package com.agricultural.machinery.service;

import com.agricultural.machinery.model.*;
import com.agricultural.machinery.repository.InMemoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

@Service
public class SubsidyService {
    
    private static final BigDecimal SUBSIDY_RATE = new BigDecimal("0.3");
    private static final BigDecimal MAX_SUBSIDY_PER_MU = new BigDecimal("50");
    private static final BigDecimal MAX_SUBSIDY_PER_ORDER = new BigDecimal("5000");
    
    @Autowired
    private InMemoryRepository repository;
    
    public SubsidyEligibility checkSubsidyEligibility(Farmer farmer, Order order) {
        if (farmer == null || order == null) {
            return new SubsidyEligibility(false, "农户或订单信息不完整");
        }
        
        if (!"VERIFIED".equals(farmer.getCertificationStatus())) {
            return new SubsidyEligibility(false, "农户尚未通过实名认证");
        }
        
        if (!"ELIGIBLE".equals(farmer.getSubsidyEligibility())) {
            return new SubsidyEligibility(false, "农户不符合补贴资格");
        }
        
        String cropType = order.getCropType();
        if (!isEligibleCrop(cropType)) {
            return new SubsidyEligibility(false, "作物类型" + cropType + "不在补贴范围内");
        }
        
        if (order.getPlotArea().compareTo(new BigDecimal("1")) < 0) {
            return new SubsidyEligibility(false, "作业面积不足1亩，不满足补贴最低要求");
        }
        
        return new SubsidyEligibility(true, "符合补贴申请条件");
    }
    
    public Subsidy applyForSubsidy(Order order, Farmer farmer) {
        SubsidyEligibility eligibility = checkSubsidyEligibility(farmer, order);
        
        Subsidy subsidy = new Subsidy();
        subsidy.setId(repository.getSubsidyId().getAndIncrement());
        subsidy.setOrderId(order.getId());
        subsidy.setFarmerId(farmer.getId());
        subsidy.setFarmerName(farmer.getName());
        subsidy.setCropType(order.getCropType());
        subsidy.setPlotArea(order.getPlotArea());
        subsidy.setOperationArea(order.getPlotArea());
        
        if (eligibility.isEligible()) {
            BigDecimal subsidyAmount = calculateSubsidyAmount(order);
            subsidy.setSubsidyType(getSubsidyType(order.getOperationType()));
            subsidy.setSubsidyRate(SUBSIDY_RATE);
            subsidy.setMaxSubsidyPerMu(MAX_SUBSIDY_PER_MU);
            subsidy.setTotalAmount(subsidyAmount);
            subsidy.setStatus("PENDING");
            
            order.setSubsidyStatus("APPLIED");
            order.setSubsidyId(subsidy.getId());
            order.setSubsidyAmount(subsidyAmount);
            
            if (order.getTotalCost() != null) {
                BigDecimal actualCost = order.getTotalCost().subtract(subsidyAmount);
                order.setActualCost(actualCost.max(BigDecimal.ZERO));
            }
        } else {
            subsidy.setStatus("REJECTED");
            subsidy.setReviewComments(eligibility.getReason());
            order.setSubsidyStatus("REJECTED");
        }
        
        repository.getSubsidies().put(subsidy.getId(), subsidy);
        repository.getOrders().put(order.getId(), order);
        
        return subsidy;
    }
    
    public Subsidy reviewSubsidy(Long subsidyId, boolean approved, String comments) {
        Subsidy subsidy = repository.getSubsidies().get(subsidyId);
        if (subsidy == null) {
            return null;
        }
        
        if (!"PENDING".equals(subsidy.getStatus())) {
            return subsidy;
        }
        
        subsidy.setReviewedAt(LocalDateTime.now());
        subsidy.setReviewComments(comments);
        
        if (approved) {
            subsidy.setStatus("APPROVED");
            subsidy.setApprovedAmount(subsidy.getTotalAmount());
            subsidy.setDisbursedAt(LocalDateTime.now());
            
            Order order = repository.getOrders().get(subsidy.getOrderId());
            if (order != null) {
                order.setSubsidyStatus("APPROVED");
                order.setSubsidyAmount(subsidy.getTotalAmount());
                
                if (order.getTotalCost() != null) {
                    BigDecimal actualCost = order.getTotalCost().subtract(subsidy.getTotalAmount());
                    order.setActualCost(actualCost.max(BigDecimal.ZERO));
                }
                
                repository.getOrders().put(order.getId(), order);
            }
        } else {
            subsidy.setStatus("REJECTED");
            subsidy.setApprovedAmount(BigDecimal.ZERO);
            
            Order order = repository.getOrders().get(subsidy.getOrderId());
            if (order != null) {
                order.setSubsidyStatus("REJECTED");
                repository.getOrders().put(order.getId(), order);
            }
        }
        
        repository.getSubsidies().put(subsidy.getId(), subsidy);
        return subsidy;
    }
    
    private BigDecimal calculateSubsidyAmount(Order order) {
        if (order.getTotalCost() == null || order.getPlotArea() == null) {
            return BigDecimal.ZERO;
        }
        
        BigDecimal byRate = order.getTotalCost().multiply(SUBSIDY_RATE);
        
        BigDecimal byArea = order.getPlotArea().multiply(MAX_SUBSIDY_PER_MU);
        
        BigDecimal subsidyAmount = byRate.min(byArea).min(MAX_SUBSIDY_PER_ORDER);
        
        return subsidyAmount.setScale(2, RoundingMode.HALF_UP);
    }
    
    private String getSubsidyType(String operationType) {
        switch (operationType) {
            case "耕地": return "耕地补贴";
            case "播种": return "播种补贴";
            case "收割": return "收割补贴";
            case "灌溉": return "灌溉补贴";
            case "施肥": return "施肥补贴";
            case "植保": return "植保补贴";
            default: return "农机作业补贴";
        }
    }
    
    private boolean isEligibleCrop(String cropType) {
        if (cropType == null) return false;
        
        String[] eligibleCrops = {"小麦", "玉米", "水稻", "大豆", "棉花", "油菜", "花生", "土豆"};
        
        for (String crop : eligibleCrops) {
            if (crop.equals(cropType)) {
                return true;
            }
        }
        return false;
    }
    
    public static class SubsidyEligibility {
        private boolean eligible;
        private String reason;
        
        public SubsidyEligibility(boolean eligible, String reason) {
            this.eligible = eligible;
            this.reason = reason;
        }

        public boolean isEligible() { return eligible; }
        public String getReason() { return reason; }
    }
}