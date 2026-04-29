package com.agricultural.machinery.repository;

import com.agricultural.machinery.model.*;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Component
public class InMemoryRepository {
    
    private final Map<Long, Machinery> machineries = new ConcurrentHashMap<>();
    private final Map<Long, Farmer> farmers = new ConcurrentHashMap<>();
    private final Map<Long, Driver> drivers = new ConcurrentHashMap<>();
    private final Map<Long, Order> orders = new ConcurrentHashMap<>();
    private final Map<Long, Subsidy> subsidies = new ConcurrentHashMap<>();
    private final Map<Long, MaintenanceTask> maintenanceTasks = new ConcurrentHashMap<>();
    private final Map<Long, RepairOrder> repairOrders = new ConcurrentHashMap<>();
    private final Map<String, MonthlyReport> reports = new ConcurrentHashMap<>();
    
    private final AtomicLong machineryId = new AtomicLong(1);
    private final AtomicLong farmerId = new AtomicLong(1);
    private final AtomicLong driverId = new AtomicLong(1);
    private final AtomicLong orderId = new AtomicLong(1);
    private final AtomicLong subsidyId = new AtomicLong(1);
    private final AtomicLong maintenanceId = new AtomicLong(1);
    private final AtomicLong repairId = new AtomicLong(1);
    
    public InMemoryRepository() {
        initSampleData();
    }
    
    private void initSampleData() {
        Machinery m1 = new Machinery();
        m1.setId(machineryId.getAndIncrement());
        m1.setName("东方红拖拉机-1");
        m1.setType("拖拉机");
        m1.setCapacity(new BigDecimal("50"));
        m1.setUnit("马力");
        m1.setStatus("AVAILABLE");
        m1.setCurrentHours(new BigDecimal("120.5"));
        m1.setCurrentMileage(new BigDecimal("850"));
        m1.setFuelConsumption(new BigDecimal("8.5"));
        m1.setMaintenanceThreshold(new BigDecimal("500"));
        m1.setLocation("总部停车场");
        
        Machinery m2 = new Machinery();
        m2.setId(machineryId.getAndIncrement());
        m2.setName("久保田收割机-1");
        m2.setType("收割机");
        m2.setCapacity(new BigDecimal("100"));
        m2.setUnit("马力");
        m2.setStatus("AVAILABLE");
        m2.setCurrentHours(new BigDecimal("450.0"));
        m2.setCurrentMileage(new BigDecimal("3200"));
        m2.setFuelConsumption(new BigDecimal("12.0"));
        m2.setMaintenanceThreshold(new BigDecimal("500"));
        m2.setLocation("总部停车场");
        
        Machinery m3 = new Machinery();
        m3.setId(machineryId.getAndIncrement());
        m3.setName("雷沃播种机-1");
        m3.setType("播种机");
        m3.setCapacity(new BigDecimal("8"));
        m3.setUnit("行");
        m3.setStatus("AVAILABLE");
        m3.setCurrentHours(new BigDecimal("85.0"));
        m3.setCurrentMileage(new BigDecimal("650"));
        m3.setFuelConsumption(new BigDecimal("6.0"));
        m3.setMaintenanceThreshold(new BigDecimal("300"));
        m3.setLocation("总部停车场");
        
        Machinery m4 = new Machinery();
        m4.setId(machineryId.getAndIncrement());
        m4.setName("迪尔灌溉设备-1");
        m4.setType("灌溉设备");
        m4.setCapacity(new BigDecimal("200"));
        m4.setUnit("立方米/小时");
        m4.setStatus("MAINTENANCE");
        m4.setCurrentHours(new BigDecimal("280.0"));
        m4.setCurrentMileage(new BigDecimal("1200"));
        m4.setFuelConsumption(new BigDecimal("5.0"));
        m4.setMaintenanceThreshold(new BigDecimal("300"));
        m4.setLocation("维修车间");
        
        machineries.put(m1.getId(), m1);
        machineries.put(m2.getId(), m2);
        machineries.put(m3.getId(), m3);
        machineries.put(m4.getId(), m4);
        
        Farmer f1 = new Farmer();
        f1.setId(farmerId.getAndIncrement());
        f1.setName("张三");
        f1.setPhone("13800138001");
        f1.setIdCard("110101199001011234");
        f1.setAddress("北京市顺义区XX村");
        f1.setCertificationStatus("VERIFIED");
        f1.setSubsidyEligibility("ELIGIBLE");
        f1.setAccountBalance(new BigDecimal("5000"));
        
        Farmer f2 = new Farmer();
        f2.setId(farmerId.getAndIncrement());
        f2.setName("李四");
        f2.setPhone("13800138002");
        f2.setIdCard("110102198505155678");
        f2.setAddress("北京市通州区XX村");
        f2.setCertificationStatus("VERIFIED");
        f2.setSubsidyEligibility("ELIGIBLE");
        f2.setAccountBalance(new BigDecimal("3000"));
        
        Farmer f3 = new Farmer();
        f3.setId(farmerId.getAndIncrement());
        f3.setName("王五");
        f3.setPhone("13800138003");
        f3.setIdCard("110103199210209101");
        f3.setAddress("北京市大兴区XX村");
        f3.setCertificationStatus("PENDING");
        f3.setSubsidyEligibility("NOT_ELIGIBLE");
        f3.setAccountBalance(new BigDecimal("1500"));
        
        farmers.put(f1.getId(), f1);
        farmers.put(f2.getId(), f2);
        farmers.put(f3.getId(), f3);
        
        Driver d1 = new Driver();
        d1.setId(driverId.getAndIncrement());
        d1.setName("赵师傅");
        d1.setPhone("13900139001");
        d1.setLicenseType("大型拖拉机驾驶证");
        d1.setStatus("AVAILABLE");
        d1.setAssignedMachineryType("拖拉机,收割机");
        
        Driver d2 = new Driver();
        d2.setId(driverId.getAndIncrement());
        d2.setName("钱师傅");
        d2.setPhone("13900139002");
        d2.setLicenseType("联合收割机驾驶证");
        d2.setStatus("AVAILABLE");
        d2.setAssignedMachineryType("收割机,播种机");
        
        Driver d3 = new Driver();
        d3.setId(driverId.getAndIncrement());
        d3.setName("孙师傅");
        d3.setPhone("13900139003");
        d3.setLicenseType("农业机械操作证");
        d3.setStatus("ON_LEAVE");
        d3.setAssignedMachineryType("播种机,灌溉设备");
        
        drivers.put(d1.getId(), d1);
        drivers.put(d2.getId(), d2);
        drivers.put(d3.getId(), d3);
    }
    
    public Map<Long, Machinery> getMachineries() { return machineries; }
    public Map<Long, Farmer> getFarmers() { return farmers; }
    public Map<Long, Driver> getDrivers() { return drivers; }
    public Map<Long, Order> getOrders() { return orders; }
    public Map<Long, Subsidy> getSubsidies() { return subsidies; }
    public Map<Long, MaintenanceTask> getMaintenanceTasks() { return maintenanceTasks; }
    public Map<Long, RepairOrder> getRepairOrders() { return repairOrders; }
    public Map<String, MonthlyReport> getReports() { return reports; }
    
    public AtomicLong getMachineryId() { return machineryId; }
    public AtomicLong getFarmerId() { return farmerId; }
    public AtomicLong getDriverId() { return driverId; }
    public AtomicLong getOrderId() { return orderId; }
    public AtomicLong getSubsidyId() { return subsidyId; }
    public AtomicLong getMaintenanceId() { return maintenanceId; }
    public AtomicLong getRepairId() { return repairId; }
}