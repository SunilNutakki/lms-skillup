
package com.lmsskillup.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MaterialSectionRequest {

    private Long sectionId;

    private String sectionTitle;

    private String sectionType;

    private String sectionContent;

    private String contentFormat;

    private Integer sequenceNo;
}
