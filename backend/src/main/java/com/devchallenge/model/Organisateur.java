package com.devchallenge.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("ORGANISATEUR")
public class Organisateur extends Utilisateur {

    @Override
    public Role getRole() {
        return Role.ORGANISATEUR;
    }
}
