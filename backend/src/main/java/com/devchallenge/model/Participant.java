package com.devchallenge.model;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("PARTICIPANT")
public class Participant extends Utilisateur {

    @Override
    public Role getRole() {
        return Role.PARTICIPANT;
    }
}
