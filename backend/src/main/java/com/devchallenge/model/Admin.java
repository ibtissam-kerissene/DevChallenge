package com.devchallenge.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("ADMIN")
public class Admin extends Utilisateur {

    @Override
    public Role getRole() {
        return Role.ADMIN;
    }
}
