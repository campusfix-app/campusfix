package com.campusfix.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.Set;

public class EnumSubsetValidator implements ConstraintValidator<EnumSubset, Enum<?>> {

    private Set<String> allowedValues;

    @Override
    public void initialize(EnumSubset constraintAnnotation) {
        this.allowedValues = Set.of(constraintAnnotation.anyOf());
    }

    @Override
    public boolean isValid(Enum<?> value, ConstraintValidatorContext context) {
        if (value == null) {
            return true;
        }
        return allowedValues.contains(value.name());
    }
}
