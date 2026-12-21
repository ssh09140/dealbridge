
package com.teamProject.dealBridge.catalog.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "regions")
public class Region {

    @Id
    @Column(length = 30)
    private String code;

    @Column(nullable = false, unique = true ,length = 50)
    private String name;

    protected Region() {
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }
}
