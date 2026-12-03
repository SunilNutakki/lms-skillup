
package com.lmsskillup.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "lms_material_section")
@Data
public class LmsMaterialSectionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "section_id")
    private Long sectionId;

    @Column(name = "material_id", nullable = false)
    private Long materialId;

    @Column(name = "section_title", nullable = false, length = 250)
    private String sectionTitle;

    @Column(name = "section_type", nullable = false, length = 30)
    private String sectionType;

    @Column(name = "section_content", nullable = false, columnDefinition = "LONGTEXT")
    private String sectionContent;

    @Column(name = "content_format", nullable = false, length = 30)
    private String contentFormat;

    @Column(name = "sequence_no", nullable = false)
    private Integer sequenceNo;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "created_by", nullable = false, length = 15)
    private String createdBy;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_by", length = 15)
    private String updatedBy;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;
}
