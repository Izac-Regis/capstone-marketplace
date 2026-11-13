package com.capstone.marketplace.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    private String id;
    private String name;
    private String email;
    private String passwordHash;
    private List<Role> roles;
    private Profile profile;
    private UserStatus status;
    private Instant createdAt;
    private Instant updatedAt;

    public enum Role {
        CONSUMER, SELLER, ADMIN
    }

    public boolean hasRole(Role role) {
        return roles != null && roles.contains(role);
    }

    public enum UserStatus {
        ACTIVE, INACTIVE, SUSPENDED
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Profile {
        private String phone;
        private String avatarUrl;
        private String bio;
        private Address address;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Address {
        private String street;
        private String city;
        private String state;
        private String zipCode;
        private String country;
    }
}
