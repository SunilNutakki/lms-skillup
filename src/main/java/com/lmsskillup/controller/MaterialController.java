
package com.lmsskillup.controller;

import com.lmsskillup.dto.MaterialRequest;
import com.lmsskillup.dto.MaterialResponse;
import com.lmsskillup.service.MaterialService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materials")
public class MaterialController {

    private final MaterialService materialService;

    public MaterialController(MaterialService materialService) {
        this.materialService = materialService;
    }

    // CREATE MATERIAL
    @PostMapping
    public ResponseEntity<MaterialResponse> createMaterial(
            @RequestBody MaterialRequest request) {

        MaterialResponse response =
                materialService.createMaterial(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // UPDATE MATERIAL
    @PutMapping("/{materialId}")
    public ResponseEntity<MaterialResponse> updateMaterial(
            @PathVariable Long materialId,
            @RequestBody MaterialRequest request) {

        MaterialResponse response =
                materialService.updateMaterial(materialId, request);

        return ResponseEntity.ok(response);
    }

    // GET MATERIAL BY ID
    @GetMapping("/{materialId}")
    public ResponseEntity<MaterialResponse> getMaterialById(
            @PathVariable Long materialId) {

        MaterialResponse response =
                materialService.getMaterialById(materialId);

        return ResponseEntity.ok(response);
    }

    // GET MATERIALS BY MODULE ID
    @GetMapping("/module/{moduleId}")
    public ResponseEntity<List<MaterialResponse>> getMaterialsByModuleId(
            @PathVariable Long moduleId) {

        List<MaterialResponse> response =
                materialService.getMaterialsByModuleId(moduleId);

        return ResponseEntity.ok(response);
    }
}
