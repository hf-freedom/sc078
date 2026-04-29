package com.agricultural.machinery.service;

import com.agricultural.machinery.model.*;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DispatchService {
    
    @Autowired
    private InMemoryRepository repository;
    
    @Autowired
    private OrderService orderService;
    
    public DispatchResult findMatchingMachineryAndDriver(String operationType, BigDecimal area, LocalDateTime scheduledTime) {
        String requiredMachineryType = getMachineryTypeForOperation(operationType);
        
        List<Machinery> availableMachineries = repository.getMachineries().values().stream()
            .filter(m -> "AVAILABLE".equals(m.getStatus()))
            .filter(m -> m.getType().equalsIgnoreCase(requiredMachineryType) || 
                        canHandleOperation(m.getType(), operationType))
            .sorted((m1, m2) -> m1.getCurrentHours().compareTo(m2.getCurrentHours()))
            .collect(Collectors.toList());
        
        if (availableMachineries.isEmpty()) {
            return new DispatchResult(false, "没有可用的" + requiredMachineryType + "，请稍后再试或选择其他作业类型", null, null);
        }
        
        Machinery selectedMachinery = availableMachineries.get(0);
        
        List<Driver> availableDrivers = repository.getDrivers().values().stream()
            .filter(d -> "AVAILABLE".equals(d.getStatus()))
            .filter(d -> d.getAssignedMachineryType().contains(selectedMachinery.getType()))
            .collect(Collectors.toList());
        
        if (availableDrivers.isEmpty()) {
            return new DispatchResult(false, "没有可用的驾驶员可以操作该类型农机", null, null);
        }
        
        Driver selectedDriver = availableDrivers.get(0);
        
        return new DispatchResult(true, "匹配成功", selectedMachinery, selectedDriver);
    }
    
    public void assignMachineryAndDriver(Order order, Machinery machinery, Driver driver) {
        order.setMachineryId(machinery.getId());
        order.setMachineryName(machinery.getName());
        order.setDriverId(driver.getId());
        order.setDriverName(driver.getName());
        
        machinery.setStatus("IN_OPERATION");
        repository.getMachineries().put(machinery.getId(), machinery);
        
        driver.setStatus("ASSIGNED");
        repository.getDrivers().put(driver.getId(), driver);
        
        order.setStatus("DISPATCHED");
    }
    
    public void releaseMachineryAndDriver(Order order) {
        if (order.getMachineryId() != null) {
            Machinery machinery = repository.getMachineries().get(order.getMachineryId());
            if (machinery != null) {
                machinery.setStatus("AVAILABLE");
                repository.getMachineries().put(machinery.getId(), machinery);
            }
        }
        
        if (order.getDriverId() != null) {
            Driver driver = repository.getDrivers().get(order.getDriverId());
            if (driver != null) {
                driver.setStatus("AVAILABLE");
                repository.getDrivers().put(driver.getId(), driver);
            }
        }
    }
    
    public DispatchResult reDispatchForFailedOrder(Order originalOrder, String failureReason) {
        releaseMachineryAndDriver(originalOrder);
        
        DispatchResult result = findMatchingMachineryAndDriver(
            originalOrder.getOperationType(),
            originalOrder.getPlotArea(),
            originalOrder.getScheduledTime()
        );
        
        if (result.isSuccess()) {
            assignMachineryAndDriver(originalOrder, result.getMachinery(), result.getDriver());
            return new DispatchResult(true, "重新调度成功：" + result.getMachinery().getName() + " - " + result.getDriver().getName(), 
                    result.getMachinery(), result.getDriver());
        }
        
        return result;
    }
    
    private String getMachineryTypeForOperation(String operationType) {
        switch (operationType) {
            case "耕地": return "拖拉机";
            case "播种": return "播种机";
            case "收割": return "收割机";
            case "灌溉": return "灌溉设备";
            case "施肥": return "拖拉机";
            case "植保": return "拖拉机";
            default: return "拖拉机";
        }
    }
    
    private boolean canHandleOperation(String machineryType, String operationType) {
        if ("拖拉机".equals(machineryType)) {
            return true;
        }
        if ("播种机".equals(machineryType) && "播种".equals(operationType)) {
            return true;
        }
        if ("收割机".equals(machineryType) && "收割".equals(operationType)) {
            return true;
        }
        if ("灌溉设备".equals(machineryType) && "灌溉".equals(operationType)) {
            return true;
        }
        return false;
    }
    
    public static class DispatchResult {
        private boolean success;
        private String message;
        private Machinery machinery;
        private Driver driver;
        
        public DispatchResult(boolean success, String message, Machinery machinery, Driver driver) {
            this.success = success;
            this.message = message;
            this.machinery = machinery;
            this.driver = driver;
        }

        public boolean isSuccess() { return success; }
        public String getMessage() { return message; }
        public Machinery getMachinery() { return machinery; }
        public Driver getDriver() { return driver; }
    }
}