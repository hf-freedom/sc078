package com.agricultural.machinery.service;

import com.agricultural.machinery.model.*;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {
    
    @Autowired
    private InMemoryRepository repository;
    
    @Autowired
    private DispatchService dispatchService;
    
    @Autowired
    private CostCalculationService costService;
    
    @Autowired
    private SubsidyService subsidyService;
    
    @Autowired
    private MaintenanceService maintenanceService;
    
    public Order createOrder(Order orderRequest) {
        Farmer farmer = repository.getFarmers().get(orderRequest.getFarmerId());
        if (farmer == null) {
            throw new IllegalArgumentException("农户不存在");
        }
        
        DispatchService.DispatchResult dispatchResult = dispatchService.findMatchingMachineryAndDriver(
            orderRequest.getOperationType(),
            orderRequest.getPlotArea(),
            orderRequest.getScheduledTime()
        );
        
        if (!dispatchResult.isSuccess()) {
            throw new IllegalStateException(dispatchResult.getMessage());
        }
        
        Order order = new Order();
        order.setId(repository.getOrderId().getAndIncrement());
        order.setFarmerId(farmer.getId());
        order.setFarmerName(farmer.getName());
        order.setPlotArea(orderRequest.getPlotArea());
        order.setCropType(orderRequest.getCropType());
        order.setOperationType(orderRequest.getOperationType());
        order.setScheduledTime(orderRequest.getScheduledTime());
        
        dispatchService.assignMachineryAndDriver(order, dispatchResult.getMachinery(), dispatchResult.getDriver());
        
        CostCalculationService.OrderCalculation calculation = costService.calculateOrderCost(
            order, dispatchResult.getMachinery()
        );
        
        order.setOperationHours(calculation.getOperationHours());
        order.setFuelUsed(calculation.getFuelUsed());
        order.setBaseCost(calculation.getBaseCost());
        order.setFuelCost(calculation.getFuelCost());
        order.setTotalCost(calculation.getTotalCost());
        
        BigDecimal farmerBalance = farmer.getAccountBalance() != null ? farmer.getAccountBalance() : BigDecimal.ZERO;
        if (farmerBalance.compareTo(calculation.getTotalCost()) < 0) {
            throw new IllegalStateException("农户余额不足，余额: " + farmerBalance + "，订单费用: " + calculation.getTotalCost());
        }
        
        SubsidyService.SubsidyEligibility eligibility = subsidyService.checkSubsidyEligibility(farmer, order);
        if (eligibility.isEligible()) {
            order.setSubsidyStatus("ELIGIBLE");
        }
        
        repository.getOrders().put(order.getId(), order);
        
        return order;
    }
    
    public Order startOperation(Long orderId) {
        Order order = repository.getOrders().get(orderId);
        if (order == null) {
            throw new IllegalArgumentException("订单不存在");
        }
        
        if (!"DISPATCHED".equals(order.getStatus())) {
            throw new IllegalStateException("订单状态不正确，当前状态：" + order.getStatus());
        }
        
        order.setStatus("IN_OPERATION");
        order.setStartTime(LocalDateTime.now());
        
        repository.getOrders().put(order.getId(), order);
        
        return order;
    }
    
    public Order completeOperation(Long orderId) {
        Order order = repository.getOrders().get(orderId);
        if (order == null) {
            throw new IllegalArgumentException("订单不存在");
        }
        
        if (!"IN_OPERATION".equals(order.getStatus())) {
            throw new IllegalStateException("订单状态不正确，当前状态：" + order.getStatus());
        }
        
        order.setStatus("COMPLETED");
        order.setEndTime(LocalDateTime.now());
        
        dispatchService.releaseMachineryAndDriver(order);
        
        if (order.getMachineryId() != null) {
            Machinery machinery = repository.getMachineries().get(order.getMachineryId());
            if (machinery != null) {
                costService.updateMachineryUsage(machinery, order.getOperationHours(), order.getFuelUsed());
                repository.getMachineries().put(machinery.getId(), machinery);
                
                maintenanceService.checkAndCreateMaintenanceTask(machinery);
            }
        }
        
        Farmer farmer = repository.getFarmers().get(order.getFarmerId());
        
        BigDecimal totalCost = order.getTotalCost();
        if (totalCost == null) {
            totalCost = BigDecimal.ZERO;
            order.setTotalCost(totalCost);
        }
        
        if (farmer != null && "ELIGIBLE".equals(order.getSubsidyStatus())) {
            subsidyService.applyForSubsidy(order, farmer);
        }
        
        BigDecimal actualCost = order.getActualCost();
        if (actualCost == null) {
            if ("APPLIED".equals(order.getSubsidyStatus()) || "APPROVED".equals(order.getSubsidyStatus())) {
                BigDecimal subsidyAmount = order.getSubsidyAmount() != null ? order.getSubsidyAmount() : BigDecimal.ZERO;
                actualCost = totalCost.subtract(subsidyAmount).max(BigDecimal.ZERO);
            } else {
                actualCost = totalCost;
            }
            order.setActualCost(actualCost);
        }
        
        if (farmer != null) {
            BigDecimal farmerBalance = farmer.getAccountBalance() != null ? farmer.getAccountBalance() : BigDecimal.ZERO;
            if (farmerBalance.compareTo(actualCost) >= 0) {
                farmer.setAccountBalance(farmerBalance.subtract(actualCost));
                repository.getFarmers().put(farmer.getId(), farmer);
                order.setStatus("SETTLED");
            }
        }
        
        repository.getOrders().put(order.getId(), order);
        
        return order;
    }
    
    public Order cancelOrder(Long orderId, String reason) {
        Order order = repository.getOrders().get(orderId);
        if (order == null) {
            throw new IllegalArgumentException("订单不存在");
        }
        
        if ("COMPLETED".equals(order.getStatus()) || "SETTLED".equals(order.getStatus()) || "CANCELLED".equals(order.getStatus())) {
            throw new IllegalStateException("订单已完成或已取消，无法再次取消");
        }
        
        dispatchService.releaseMachineryAndDriver(order);
        
        LocalDateTime now = LocalDateTime.now();
        BigDecimal estimatedCost = order.getTotalCost();
        if (estimatedCost == null) {
            estimatedCost = BigDecimal.ZERO;
        }
        
        BigDecimal penalty = costService.calculatePenalty(estimatedCost, order.getScheduledTime(), now);
        order.setPenaltyFee(penalty);
        order.setCancelReason(reason);
        order.setStatus("CANCELLED");
        
        repository.getOrders().put(order.getId(), order);
        
        return order;
    }
    
    public Order reportFailure(Long orderId, String failureDescription, String failureType) {
        Order order = repository.getOrders().get(orderId);
        if (order == null) {
            throw new IllegalArgumentException("订单不存在");
        }
        
        if (!"IN_OPERATION".equals(order.getStatus())) {
            throw new IllegalStateException("只有作业中的订单才能报告故障");
        }
        
        RepairOrder repairOrder = new RepairOrder();
        repairOrder.setId(repository.getRepairId().getAndIncrement());
        repairOrder.setMachineryId(order.getMachineryId());
        repairOrder.setMachineryName(order.getMachineryName());
        repairOrder.setRelatedOrderId(order.getId());
        repairOrder.setFailureType(failureType);
        repairOrder.setFailureDescription(failureDescription);
        repairOrder.setStatus("REPORTED");
        
        repository.getRepairOrders().put(repairOrder.getId(), repairOrder);
        
        if (order.getMachineryId() != null) {
            Machinery machinery = repository.getMachineries().get(order.getMachineryId());
            if (machinery != null) {
                machinery.setStatus("BROKEN");
                repository.getMachineries().put(machinery.getId(), machinery);
            }
        }
        
        order.setStatus("FAILED");
        
        DispatchService.DispatchResult reDispatchResult = dispatchService.reDispatchForFailedOrder(order, failureDescription);
        if (reDispatchResult.isSuccess()) {
            order.setStatus("RE_DISPATCHED");
        }
        
        repository.getOrders().put(order.getId(), order);
        
        return order;
    }
    
    public Order getOrderById(Long id) {
        return repository.getOrders().get(id);
    }
    
    public List<Order> getAllOrders() {
        return repository.getOrders().values().stream()
            .sorted((o1, o2) -> o2.getCreatedAt().compareTo(o1.getCreatedAt()))
            .collect(Collectors.toList());
    }
    
    public List<Order> getOrdersByStatus(String status) {
        return repository.getOrders().values().stream()
            .filter(o -> status.equals(o.getStatus()))
            .sorted((o1, o2) -> o2.getCreatedAt().compareTo(o1.getCreatedAt()))
            .collect(Collectors.toList());
    }
    
    public List<Order> getOrdersByFarmer(Long farmerId) {
        return repository.getOrders().values().stream()
            .filter(o -> farmerId.equals(o.getFarmerId()))
            .sorted((o1, o2) -> o2.getCreatedAt().compareTo(o1.getCreatedAt()))
            .collect(Collectors.toList());
    }
}