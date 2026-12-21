
package com.teamProject.dealBridge.catalog.service;

import com.teamProject.dealBridge.catalog.dto.RegionResponse;
import com.teamProject.dealBridge.catalog.repository.RegionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class RegionService {

    private final RegionRepository regionRepository;

    public RegionService(RegionRepository regionRepository) {
        this.regionRepository = regionRepository;
    }

    public List<RegionResponse> getRegions() {
        return regionRepository.findAll()
                .stream()
                .map(region -> new RegionResponse(
                        region.getCode(),
                        region.getName()
                ))
                .toList();
    }
}
