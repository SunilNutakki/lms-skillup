
package com.lmsskillup.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
public class MaterialResponse {

    private Long materialId;

    private String materialCode;

    private Long moduleId;

    private String materialName;

    private String materialType;

    private Long materialTypeId;

    private Integer sequenceNo;

    private String status;

    private Long statusId;

    private LocalDateTime createdAt;

    private List<MaterialSectionResponse> sections;
}
