
package com.lmsskillup.service;

import com.lmsskillup.dto.MaterialRequest;
import com.lmsskillup.dto.MaterialResponse;

import java.util.List;

public interface MaterialService {

    MaterialResponse createMaterial(MaterialRequest request);

    MaterialResponse updateMaterial(Long materialId, MaterialRequest request);

    MaterialResponse getMaterialById(Long materialId);

    List<MaterialResponse> getMaterialsByModuleId(Long moduleId);
}
