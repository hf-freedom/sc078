package com.agricultural.machinery.service;

import com.agricultural.machinery.model.*;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MaintenanceService {
    
    @Autowired
    private InMemoryRepository repository;
    
    public void checkAndCreateMaintenanceTask(Machinery machinery) {
        if (machinery == null || machinery.getCurrentHours() == null || machinery.getMaintenanceThreshold() == null) {
            return;
        }
        
        BigDecimal hoursSinceLastMaintenance = calculateHoursSinceLastMaintenance(machinery);
        
        if (hoursSinceLastMaintenance.compareTo(machinery.getMaintenanceThreshold()) >= 0) {
            boolean hasPendingMaintenance = repository.getMaintenanceTasks().values().stream()
                .anyMatch(t -> t.getMachineryId().equals(machinery.getId()) && 
                        ("PENDING".equals(t.getStatus()) || "IN_PROGRESS".equals(t.getStatus())));
            
            if (!hasPendingMaintenance) {
                createMaintenanceTask(machinery, hoursSinceLastMaintenance);
            }
        }
    }
    
    private BigDecimal calculateHoursSinceLastMaintenance(Machinery machinery) {
        if (machinery.getLastMaintenanceTime() == null) {
            return machinery.getCurrentHours();
        }
        return machinery.getCurrentHours();
    }
    
    private void createMaintenanceTask(Machinery machinery, BigDecimal hoursSinceLastMaintenance) {
        MaintenanceTask task = new MaintenanceTask();
        task.setId(repository.getMaintenanceId().getAndIncrement());
        task.setMachineryId(machinery.getId());
        task.setMachineryName(machinery.getName());
        task.setType("REGULAR");
        task.setDescription("定期保养：已达到" + hoursSinceLastMaintenance + "小时，需要进行保养");
        task.setCurrentHours(machinery.getCurrentHours());
        task.setThreshold(machinery.getMaintenanceThreshold());
        task.setStatus("PENDING");
        task.setScheduledTime(LocalDateTime.now().plusDays(1));
        
        repository.getMaintenanceTasks().put(task.getId(), task);
        
        if ("AVAILABLE".equals(machinery.getStatus())) {
            machinery.setStatus("NEEDS_MAINTENANCE");
            repository.getMachineries().put(machinery.getId(), machinery);
        }
    }
    
    public MaintenanceTask startMaintenance(Long taskId, String technician) {
        MaintenanceTask task = repository.getMaintenanceTasks().get(taskId);
        if (task == null) {
            throw new IllegalArgumentException("保养任务不存在");
        }
        
        if (!"PENDING".equals(task.getStatus())) {
            throw new IllegalStateException("保养任务状态不正确，当前状态：" + task.getStatus());
        }
        
        task.setStatus("IN_PROGRESS");
        task.setTechnician(technician);
        
        Machinery machinery = repository.getMachineries().get(task.getMachineryId());
        if (machinery != null) {
            machinery.setStatus("MAINTENANCE");
            repository.getMachineries().put(machinery.getId(), machinery);
        }
        
        repository.getMaintenanceTasks().put(task.getId(), task);
        
        return task;
    }
    
    public MaintenanceTask completeMaintenance(Long taskId, BigDecimal cost, String notes) {
        MaintenanceTask task = repository.getMaintenanceTasks().get(taskId);
        if (task == null) {
            throw new IllegalArgumentException("保养任务不存在");
        }
        
        if (!"IN_PROGRESS".equals(task.getStatus())) {
            throw new IllegalStateException("保养任务状态不正确，当前状态：" + task.getStatus());
        }
        
        task.setStatus("COMPLETED");
        task.setCompletedAt(LocalDateTime.now());
        task.setCost(cost);
        task.setNotes(notes);
        
        Machinery machinery = repository.getMachineries().get(task.getMachineryId());
        if (machinery != null) {
            machinery.setStatus("AVAILABLE");
            machinery.setLastMaintenanceTime(LocalDateTime.now());
            repository.getMachineries().put(machinery.getId(), machinery);
        }
        
        repository.getMaintenanceTasks().put(task.getId(), task);
        
        return task;
    }
    
    @Scheduled(cron = "0 0 8 * * ?")
    public void dailyMaintenanceCheck() {
        for (Machinery machinery : repository.getMachineries().values()) {
            checkAndCreateMaintenanceTask(machinery);
        }
    }
    
    public List<MaintenanceTask> getAllMaintenanceTasks() {
        return repository.getMaintenanceTasks().values().stream()
            .sorted((t1, t2) -> t2.getCreatedAt().compareTo(t1.getCreatedAt()))
            .collect(Collectors.toList());
    }
    
    public List<MaintenanceTask> getPendingMaintenanceTasks() {
        return repository.getMaintenanceTasks().values().stream()
            .filter(t -> "PENDING".equals(t.getStatus()))
            .sorted((t1, t2) -> t1.getCreatedAt().compareTo(t2.getCreatedAt()))
            .collect(Collectors.toList());
    }
}