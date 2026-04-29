package com.agricultural.machinery.model;

import java.math.BigDecimal;

public class Farmer {
    private Long id;
    private String name;
    private String phone;
    private String idCard;
    private String address;
    private String certificationStatus; 
    private String subsidyEligibility; 
    private BigDecimal accountBalance; 
    
    public Farmer() {}
    
    public Farmer(Long id, String name, String phone, String idCard, String address,
                  String certificationStatus, String subsidyEligibility, BigDecimal accountBalance) {
        this.id = id;
        this.name = name;
        this.phone = phone;
        this.idCard = idCard;
        this.address = address;
        this.certificationStatus = certificationStatus;
        this.subsidyEligibility = subsidyEligibility;
        this.accountBalance = accountBalance;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getIdCard() { return idCard; }
    public void setIdCard(String idCard) { this.idCard = idCard; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCertificationStatus() { return certificationStatus; }
    public void setCertificationStatus(String certificationStatus) { this.certificationStatus = certificationStatus; }
    public String getSubsidyEligibility() { return subsidyEligibility; }
    public void setSubsidyEligibility(String subsidyEligibility) { this.subsidyEligibility = subsidyEligibility; }
    public BigDecimal getAccountBalance() { return accountBalance; }
    public void setAccountBalance(BigDecimal accountBalance) { this.accountBalance = accountBalance; }
}