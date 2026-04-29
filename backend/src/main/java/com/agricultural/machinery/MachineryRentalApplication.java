package com.agricultural.machinery;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MachineryRentalApplication {
    public static void main(String[] args) {
        SpringApplication.run(MachineryRentalApplication.class, args);
    }
}