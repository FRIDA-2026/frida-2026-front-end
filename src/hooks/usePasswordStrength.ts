'use client';

import { useState } from 'react';

export function usePasswordStrength() {
  const [passwordField, setPasswordField] = useState<string>('');
  const [characterReq, setCharacterReq] = useState<boolean>(false);
  const [upperCaseReq, setUpperCaseReq] = useState<boolean>(false);
  const [lowerCaseReq, setLowerCaseReq] = useState<boolean>(false);
  const [specialCharReq, setSpecialCharReq] = useState<boolean>(false);
  const [numberReq, setNumberReq] = useState<boolean>(false);

  function handlePasswordChange(value: string) {
    setCharacterReq(value.length >= 8);
    setUpperCaseReq(/[A-Z]/.test(value));
    setLowerCaseReq(/[a-z]/.test(value));
    setSpecialCharReq(/[!@#$%^&*(),.?"{}|<>]/.test(value));
    setNumberReq(/[0-9]/.test(value));

    setPasswordField(value);
  }

  return {
    passwordField,
    characterReq,
    upperCaseReq,
    lowerCaseReq,
    specialCharReq,
    numberReq,
    handlePasswordChange,
  };
}
