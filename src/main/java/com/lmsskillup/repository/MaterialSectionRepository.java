
package com.lmsskillup.repository;

import com.lmsskillup.entity.LmsMaterialSectionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaterialSectionRepository
        extends JpaRepository<LmsMaterialSectionEntity, Long> {

    List<LmsMaterialSectionEntity>
        findByMaterialIdAndIsActiveTrueOrderBySequenceNoAsc(
            Long materialId
        );

    List<LmsMaterialSectionEntity>
        findByMaterialIdOrderBySequenceNoAsc(Long materialId);

    void deleteByMaterialId(Long materialId);

    boolean existsByMaterialIdAndSequenceNo(
        Long materialId,
        Integer sequenceNo
    );
}
