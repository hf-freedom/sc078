package com.agricultural.machinery.service;

import com.agricultural.machinery.model.*;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {
    
    @Autowired
    private InMemoryRepository repository;
    
    public MonthlyReport generateMonthlyReport(YearMonth month) {
        MonthlyReport report = new MonthlyReport();
        report.setReportMonth(month);
        
        List<Order> monthOrders = repository.getOrders().values().stream()
            .filter(o -> isInMonth(o, month))
            .collect(Collectors.toList());
        
        report.setRevenueSummary(generateRevenueSummary(monthOrders));
        report.setFuelSummary(generateFuelSummary(monthOrders));
        report.setSubsidySummary(generateSubsidySummary(month));
        report.setMachineryUsage(generateMachineryUsage(monthOrders));
        report.setTopOrders(generateTopOrders(monthOrders));
        
        String reportKey = month.toString();
        repository.getReports().put(reportKey, report);
        
        return report;
    }
    
    private boolean isInMonth(Order order, YearMonth month) {
        if (order.getCreatedAt() == null) return false;
        
        YearMonth orderMonth = YearMonth.from(order.getCreatedAt());
        return orderMonth.equals(month);
    }
    
    private MonthlyReport.RevenueSummary generateRevenueSummary(List<Order> orders) {
        MonthlyReport.RevenueSummary summary = new MonthlyReport.RevenueSummary();
        
        summary.setTotalOrders(orders.size());
        
        List<Order> completedOrders = orders.stream()
            .filter(o -> "COMPLETED".equals(o.getStatus()) || "SETTLED".equals(o.getStatus()))
            .collect(Collectors.toList());
        summary.setCompletedOrders(completedOrders.size());
        
        BigDecimal totalRevenue = completedOrders.stream()
            .map(o -> o.getTotalCost() != null ? o.getTotalCost() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.setTotalRevenue(totalRevenue);
        
        if (!completedOrders.isEmpty()) {
            BigDecimal avgOrderValue = totalRevenue.divide(
                new BigDecimal(completedOrders.size()), 2, RoundingMode.HALF_UP
            );
            summary.setAvgOrderValue(avgOrderValue);
        } else {
            summary.setAvgOrderValue(BigDecimal.ZERO);
        }
        
        Map<String, Integer> ordersByType = new HashMap<>();
        for (Order order : orders) {
            String type = order.getOperationType() != null ? order.getOperationType() : "未知";
            ordersByType.merge(type, 1, Integer::sum);
        }
        summary.setOrdersByType(ordersByType);
        
        return summary;
    }
    
    private MonthlyReport.FuelSummary generateFuelSummary(List<Order> orders) {
        MonthlyReport.FuelSummary summary = new MonthlyReport.FuelSummary();
        
        List<Order> completedOrders = orders.stream()
            .filter(o -> "COMPLETED".equals(o.getStatus()) || "SETTLED".equals(o.getStatus()))
            .filter(o -> o.getFuelUsed() != null && o.getOperationHours() != null)
            .collect(Collectors.toList());
        
        BigDecimal totalFuelUsed = completedOrders.stream()
            .map(Order::getFuelUsed)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.setTotalFuelUsed(totalFuelUsed);
        
        BigDecimal fuelPrice = new BigDecimal("7.5");
        summary.setTotalFuelCost(totalFuelUsed.multiply(fuelPrice).setScale(2, RoundingMode.HALF_UP));
        
        if (!completedOrders.isEmpty()) {
            BigDecimal totalHours = completedOrders.stream()
                .map(Order::getOperationHours)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            if (totalHours.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal avgFuelPerHour = totalFuelUsed.divide(totalHours, 2, RoundingMode.HALF_UP);
                summary.setAvgFuelPerHour(avgFuelPerHour);
            } else {
                summary.setAvgFuelPerHour(BigDecimal.ZERO);
            }
        } else {
            summary.setAvgFuelPerHour(BigDecimal.ZERO);
        }
        
        Map<Long, BigDecimal> fuelByMachinery = new HashMap<>();
        for (Order order : completedOrders) {
            if (order.getMachineryId() != null && order.getFuelUsed() != null) {
                fuelByMachinery.merge(order.getMachineryId(), order.getFuelUsed(), BigDecimal::add);
            }
        }
        summary.setFuelByMachinery(fuelByMachinery);
        
        return summary;
    }
    
    private MonthlyReport.SubsidySummary generateSubsidySummary(YearMonth month) {
        MonthlyReport.SubsidySummary summary = new MonthlyReport.SubsidySummary();
        
        List<Subsidy> monthSubsidies = repository.getSubsidies().values().stream()
            .filter(s -> s.getAppliedAt() != null && YearMonth.from(s.getAppliedAt()).equals(month))
            .collect(Collectors.toList());
        
        summary.setTotalApplications(monthSubsidies.size());
        
        long approvedCount = monthSubsidies.stream()
            .filter(s -> "APPROVED".equals(s.getStatus()))
            .count();
        summary.setApprovedApplications((int) approvedCount);
        
        BigDecimal totalSubsidyAmount = monthSubsidies.stream()
            .filter(s -> "APPROVED".equals(s.getStatus()))
            .map(s -> s.getApprovedAmount() != null ? s.getApprovedAmount() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.setTotalSubsidyAmount(totalSubsidyAmount);
        
        if (approvedCount > 0) {
            BigDecimal avgSubsidyPerOrder = totalSubsidyAmount.divide(
                new BigDecimal(approvedCount), 2, RoundingMode.HALF_UP
            );
            summary.setAvgSubsidyPerOrder(avgSubsidyPerOrder);
        } else {
            summary.setAvgSubsidyPerOrder(BigDecimal.ZERO);
        }
        
        Map<String, BigDecimal> subsidyByType = new HashMap<>();
        for (Subsidy subsidy : monthSubsidies) {
            if ("APPROVED".equals(subsidy.getStatus())) {
                String type = subsidy.getSubsidyType() != null ? subsidy.getSubsidyType() : "未知";
                BigDecimal amount = subsidy.getApprovedAmount() != null ? subsidy.getApprovedAmount() : BigDecimal.ZERO;
                subsidyByType.merge(type, amount, BigDecimal::add);
            }
        }
        summary.setSubsidyByType(subsidyByType);
        
        return summary;
    }
    
    private MonthlyReport.MachineryUsageReport generateMachineryUsage(List<Order> orders) {
        MonthlyReport.MachineryUsageReport report = new MonthlyReport.MachineryUsageReport();
        
        Map<Long, List<Order>> ordersByMachinery = orders.stream()
            .filter(o -> o.getMachineryId() != null)
            .collect(Collectors.groupingBy(Order::getMachineryId));
        
        List<MonthlyReport.MachineryUsageItem> items = new ArrayList<>();
        
        for (Map.Entry<Long, List<Order>> entry : ordersByMachinery.entrySet()) {
            Long machineryId = entry.getKey();
            List<Order> machineryOrders = entry.getValue();
            
            Machinery machinery = repository.getMachineries().get(machineryId);
            
            MonthlyReport.MachineryUsageItem item = new MonthlyReport.MachineryUsageItem();
            item.setMachineryId(machineryId);
            item.setMachineryName(machinery != null ? machinery.getName() : "未知农机");
            item.setMachineryType(machinery != null ? machinery.getType() : "未知");
            item.setOperationCount(machineryOrders.size());
            
            BigDecimal totalHours = machineryOrders.stream()
                .map(o -> o.getOperationHours() != null ? o.getOperationHours() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            item.setTotalHours(totalHours);
            
            BigDecimal totalArea = machineryOrders.stream()
                .map(o -> o.getPlotArea() != null ? o.getPlotArea() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            item.setTotalArea(totalArea);
            
            BigDecimal totalRevenue = machineryOrders.stream()
                .filter(o -> "COMPLETED".equals(o.getStatus()) || "SETTLED".equals(o.getStatus()))
                .map(o -> o.getTotalCost() != null ? o.getTotalCost() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            item.setTotalRevenue(totalRevenue);
            
            BigDecimal totalFuelUsed = machineryOrders.stream()
                .map(o -> o.getFuelUsed() != null ? o.getFuelUsed() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            item.setTotalFuelUsed(totalFuelUsed);
            
            items.add(item);
        }
        
        report.setMachineryItems(items);
        return report;
    }
    
    private List<MonthlyReport.OrderSummary> generateTopOrders(List<Order> orders) {
        return orders.stream()
            .filter(o -> o.getTotalCost() != null)
            .sorted((o1, o2) -> o2.getTotalCost().compareTo(o1.getTotalCost()))
            .limit(10)
            .map(this::toOrderSummary)
            .collect(Collectors.toList());
    }
    
    private MonthlyReport.OrderSummary toOrderSummary(Order order) {
        MonthlyReport.OrderSummary summary = new MonthlyReport.OrderSummary();
        summary.setOrderId(order.getId());
        summary.setFarmerName(order.getFarmerName());
        summary.setMachineryName(order.getMachineryName());
        summary.setArea(order.getPlotArea());
        summary.setTotalCost(order.getTotalCost());
        summary.setStatus(order.getStatus());
        return summary;
    }
    
    @Scheduled(cron = "0 0 1 1 * ?")
    public void generateMonthlyReportAutomatically() {
        YearMonth lastMonth = YearMonth.now().minusMonths(1);
        generateMonthlyReport(lastMonth);
    }
    
    public MonthlyReport getReport(YearMonth month) {
        String key = month.toString();
        MonthlyReport report = repository.getReports().get(key);
        if (report == null) {
            report = generateMonthlyReport(month);
        }
        return report;
    }
    
    public List<YearMonth> getAvailableReportMonths() {
        return repository.getReports().keySet().stream()
            .map(YearMonth::parse)
            .sorted(Comparator.reverseOrder())
            .collect(Collectors.toList());
    }
}