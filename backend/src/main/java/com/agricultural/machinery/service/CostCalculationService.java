package com.agricultural.machinery.service;

import com.agricultural.machinery.model.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;

@Service
public class CostCalculationService {
    
    private static final BigDecimal BASE_RATE_PER_HOUR = new BigDecimal("150");
    private static final BigDecimal FUEL_PRICE_PER_LITER = new BigDecimal("7.5");
    private static final BigDecimal PENALTY_RATE_WITHIN_24H = new BigDecimal("0.3");
    private static final BigDecimal PENALTY_RATE_WITHIN_48H = new BigDecimal("0.2");
    private static final BigDecimal PENALTY_RATE_AFTER_48H = new BigDecimal("0.1");
    
    public OrderCalculation calculateOrderCost(Order order, Machinery machinery) {
        BigDecimal operationHours = calculateOperationHours(order.getPlotArea(), machinery);
        
        BigDecimal baseCost = calculateBaseCost(operationHours, order.getOperationType());
        
        BigDecimal fuelUsed = calculateFuelConsumption(operationHours, machinery);
        BigDecimal fuelCost = fuelUsed.multiply(FUEL_PRICE_PER_LITER);
        
        BigDecimal totalCost = baseCost.add(fuelCost);
        
        return new OrderCalculation(operationHours, fuelUsed, baseCost, fuelCost, totalCost);
    }
    
    public BigDecimal calculateOperationHours(BigDecimal area, Machinery machinery) {
        if (area == null || machinery == null) {
            return BigDecimal.ZERO;
        }
        
        BigDecimal efficiency;
        switch (machinery.getType()) {
            case "拖拉机":
                efficiency = new BigDecimal("5");
                break;
            case "收割机":
                efficiency = new BigDecimal("8");
                break;
            case "播种机":
                efficiency = new BigDecimal("6");
                break;
            case "灌溉设备":
                efficiency = new BigDecimal("3");
                break;
            default:
                efficiency = new BigDecimal("4");
        }
        
        return area.divide(efficiency, 2, RoundingMode.HALF_UP);
    }
    
    public BigDecimal calculateBaseCost(BigDecimal hours, String operationType) {
        BigDecimal rate = BASE_RATE_PER_HOUR;
        
        if ("收割".equals(operationType)) {
            rate = rate.multiply(new BigDecimal("1.5"));
        } else if ("灌溉".equals(operationType)) {
            rate = rate.multiply(new BigDecimal("0.8"));
        } else if ("植保".equals(operationType)) {
            rate = rate.multiply(new BigDecimal("1.2"));
        }
        
        return hours.multiply(rate).setScale(2, RoundingMode.HALF_UP);
    }
    
    public BigDecimal calculateFuelConsumption(BigDecimal hours, Machinery machinery) {
        if (hours == null || machinery == null || machinery.getFuelConsumption() == null) {
            return BigDecimal.ZERO;
        }
        
        return hours.multiply(machinery.getFuelConsumption()).setScale(2, RoundingMode.HALF_UP);
    }
    
    public BigDecimal calculatePenalty(BigDecimal estimatedCost, LocalDateTime scheduledTime, LocalDateTime cancelTime) {
        if (scheduledTime == null || cancelTime == null) {
            return BigDecimal.ZERO;
        }
        
        Duration duration = Duration.between(cancelTime, scheduledTime);
        long hoursUntilScheduled = duration.toHours();
        
        BigDecimal penaltyRate;
        if (hoursUntilScheduled < 24) {
            penaltyRate = PENALTY_RATE_WITHIN_24H;
        } else if (hoursUntilScheduled < 48) {
            penaltyRate = PENALTY_RATE_WITHIN_48H;
        } else {
            penaltyRate = PENALTY_RATE_AFTER_48H;
        }
        
        return estimatedCost.multiply(penaltyRate).setScale(2, RoundingMode.HALF_UP);
    }
    
    public void updateMachineryUsage(Machinery machinery, BigDecimal hours, BigDecimal fuelUsed) {
        if (machinery.getCurrentHours() != null) {
            machinery.setCurrentHours(machinery.getCurrentHours().add(hours));
        }
        
        if (machinery.getCurrentMileage() != null) {
            BigDecimal estimatedMileage = hours.multiply(new BigDecimal("15"));
            machinery.setCurrentMileage(machinery.getCurrentMileage().add(estimatedMileage));
        }
    }
    
    public static class OrderCalculation {
        private BigDecimal operationHours;
        private BigDecimal fuelUsed;
        private BigDecimal baseCost;
        private BigDecimal fuelCost;
        private BigDecimal totalCost;
        
        public OrderCalculation(BigDecimal operationHours, BigDecimal fuelUsed, 
                                BigDecimal baseCost, BigDecimal fuelCost, BigDecimal totalCost) {
            this.operationHours = operationHours;
            this.fuelUsed = fuelUsed;
            this.baseCost = baseCost;
            this.fuelCost = fuelCost;
            this.totalCost = totalCost;
        }

        public BigDecimal getOperationHours() { return operationHours; }
        public BigDecimal getFuelUsed() { return fuelUsed; }
        public BigDecimal getBaseCost() { return baseCost; }
        public BigDecimal getFuelCost() { return fuelCost; }
        public BigDecimal getTotalCost() { return totalCost; }
    }
}