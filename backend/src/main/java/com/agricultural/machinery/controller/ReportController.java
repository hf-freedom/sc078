package com.agricultural.machinery.controller;

import com.agricultural.machinery.model.MonthlyReport;
import com.agricultural.machinery.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:3003")
public class ReportController {
    
    @Autowired
    private ReportService reportService;
    
    @GetMapping("/monthly/{year}/{month}")
    public ResponseEntity<MonthlyReport> getMonthlyReport(@PathVariable int year, @PathVariable int month) {
        try {
            YearMonth yearMonth = YearMonth.of(year, month);
            MonthlyReport report = reportService.getReport(yearMonth);
            return ResponseEntity.ok(report);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/current")
    public ResponseEntity<MonthlyReport> getCurrentMonthReport() {
        YearMonth currentMonth = YearMonth.now();
        MonthlyReport report = reportService.getReport(currentMonth);
        return ResponseEntity.ok(report);
    }
    
    @GetMapping("/last")
    public ResponseEntity<MonthlyReport> getLastMonthReport() {
        YearMonth lastMonth = YearMonth.now().minusMonths(1);
        MonthlyReport report = reportService.getReport(lastMonth);
        return ResponseEntity.ok(report);
    }
    
    @GetMapping("/available")
    public List<YearMonth> getAvailableReportMonths() {
        return reportService.getAvailableReportMonths();
    }
    
    @PostMapping("/generate/{year}/{month}")
    public ResponseEntity<MonthlyReport> generateReport(@PathVariable int year, @PathVariable int month) {
        try {
            YearMonth yearMonth = YearMonth.of(year, month);
            MonthlyReport report = reportService.generateMonthlyReport(yearMonth);
            return ResponseEntity.ok(report);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
}