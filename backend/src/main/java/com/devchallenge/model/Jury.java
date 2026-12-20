package com.devchallenge.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("JURY")
public class Jury extends Utilisateur {

    @Override
    public Role getRole() {
        return Role.JURY;
    }
}
