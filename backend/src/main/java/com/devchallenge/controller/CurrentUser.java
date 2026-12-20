package com.devchallenge.controller;

import com.devchallenge.security.UserPrincipal;
import jakarta.ws.rs.core.SecurityContext;

final class CurrentUser {

    private CurrentUser() {
    }

    static Long id(SecurityContext sc) {
        return ((UserPrincipal) sc.getUserPrincipal()).id();
    }
}
