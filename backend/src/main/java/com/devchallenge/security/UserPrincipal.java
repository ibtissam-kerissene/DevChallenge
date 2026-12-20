package com.devchallenge.security;

import com.devchallenge.model.Role;
import java.security.Principal;

public record UserPrincipal(Long id, String email, Role role) implements Principal {

    @Override
    public String getName() {
        return email;
    }
}
