
package com.lmsskillup.repository;

import com.lmsskillup.entity.LmsModuleMaterialEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ModuleMaterialRepository
        extends JpaRepository<LmsModuleMaterialEntity, Long> {

    List<LmsModuleMaterialEntity>
        findByModuleIdOrderBySequenceNoAsc(Long moduleId);

    Optional<LmsModuleMaterialEntity>
        findByMaterialCode(String materialCode);

    boolean existsByModuleIdAndSequenceNo(
        Long moduleId,
        Integer sequenceNo
    );

    boolean existsByModuleIdAndSequenceNoAndMaterialIdNot(
        Long moduleId,
        Integer sequenceNo,
        Long materialId
    );
}
