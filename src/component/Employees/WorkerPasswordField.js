import React, { useEffect, useState } from "react";
import axios from "axios";
import InputElement from "../common/InputElement";

const BASE_URL = process.env.REACT_APP_BASE_URL;

/**
 * App login password of a worker. Shown only when this client logs in with a password
 * (OTP clients do not need one).
 */
const WorkerPasswordField = ({ value, onChange, editing = false }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const code = localStorage.getItem("tenantClientCode") || "";
    if (!code) return;
    axios
      .get(`${BASE_URL}/api/users/client/${encodeURIComponent(code)}`)
      .then((res) => setShow(res.data?.data?.workerLoginMethod === "password"))
      .catch(() => setShow(false));
  }, []);

  if (!show) return null;

  return (
    <div className="md:col-span-1">
      <InputElement
        name="App Login Password"
        type="password"
        value={value}
        onChange={(d) => onChange(d?.value ?? d?.target?.value ?? d)}
        variant="solid"
        autofill="new-password"
        placeholder={editing ? "Leave empty to keep it" : "At least 6 characters"}
        error={value && value.length < 6 ? "At least 6 characters" : null}
      />
    </div>
  );
};

export default WorkerPasswordField;
