
package com.lmsskillup.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "lms_module_material")
@Data
public class LmsModuleMaterialEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "material_id")
    private Long materialId;

    // Generated automatically by MySQL trigger
    @Column(name = "material_code", insertable = false, updatable = false)
    private String materialCode;

    @Column(name = "module_id", nullable = false)
    private Long moduleId;

    @Column(name = "material_name", nullable = false, length = 250)
    private String materialName;

    @Column(name = "material_type", nullable = false, length = 30)
    private String materialType;

    @Column(name = "file_name", length = 500)
    private String fileName;

    @Column(name = "file_path", length = 1000)
    private String filePath;

    @Column(name = "file_url", length = 1000)
    private String fileUrl;

    @Column(name = "sequence_no", nullable = false)
    private Integer sequenceNo;

    @Column(name = "status", nullable = false, length = 20)
    private String status;

    @Column(name = "created_by", nullable = false, length = 15)
    private String createdBy;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_by", length = 15)
    private String updatedBy;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    @Column(name = "material_type_id")
    private Long materialTypeId;

    @Column(name = "status_id")
    private Long statusId;
}
