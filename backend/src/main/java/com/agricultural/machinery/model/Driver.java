package com.agricultural.machinery.model;

public class Driver {
    private Long id;
    private String name;
    private String phone;
    private String licenseType; 
    private String status; 
    private String assignedMachineryType; 
    
    public Driver() {}
    
    public Driver(Long id, String name, String phone, String licenseType, 
                  String status, String assignedMachineryType) {
        this.id = id;
        this.name = name;
        this.phone = phone;
        this.licenseType = licenseType;
        this.status = status;
        this.assignedMachineryType = assignedMachineryType;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getLicenseType() { return licenseType; }
    public void setLicenseType(String licenseType) { this.licenseType = licenseType; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAssignedMachineryType() { return assignedMachineryType; }
    public void setAssignedMachineryType(String assignedMachineryType) { this.assignedMachineryType = assignedMachineryType; }
}