
package com.lmsskillup.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class MaterialRequest {

    private Long moduleId;

    private String materialName;

    private String materialType;

    private Integer sequenceNo;

    private List<MaterialSectionRequest> sections;
}
