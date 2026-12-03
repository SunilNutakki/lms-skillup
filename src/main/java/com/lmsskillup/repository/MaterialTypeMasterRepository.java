
package com.lmsskillup.repository;

import com.lmsskillup.entity.LmsMaterialTypeMasterEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MaterialTypeMasterRepository
        extends JpaRepository<LmsMaterialTypeMasterEntity, Long> {

    Optional<LmsMaterialTypeMasterEntity>
        findByMaterialTypeCodeAndIsActiveTrue(String materialTypeCode);
}
