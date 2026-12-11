package com.example.rental_platform.security;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.example.rental_platform.model.User;

public class CustomUserDetails implements UserDetails {

    // =========================
    // USER ENTITY
    // =========================
    private final User user;

    public CustomUserDetails(User user) {
        this.user = user;
    }

    // =========================
    // USER ROLE
    // =========================
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {

        return List.of(
                new SimpleGrantedAuthority(
                        "ROLE_" + user.getRole().name())
        );
    }

    // =========================
    // PASSWORD
    // =========================
    @Override
    public String getPassword() {
        return user.getPassword();
    }

    // =========================
    // USERNAME (EMAIL)
    // =========================
    @Override
    public String getUsername() {
        return user.getEmail();
    }

    // =========================
    // ACCOUNT STATUS
    // =========================
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

}