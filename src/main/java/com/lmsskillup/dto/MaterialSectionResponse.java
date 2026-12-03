
package com.lmsskillup.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class MaterialSectionResponse {

    private Long sectionId;

    private Long materialId;

    private String sectionTitle;

    private String sectionType;

    private String sectionContent;

    private String contentFormat;

    private Integer sequenceNo;

    private Boolean isActive;

    private LocalDateTime createdAt;
}
