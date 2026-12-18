import React, { useState } from "react";
import PhoneInput from "../../common/PhoneInput";
import InputElement from "../../common/InputElement";
import Button from "../../common/Button";
import { requestOTP, loginUserApi, passwordLoginApi } from "../../../apis/loginApi";
import { verifyTenantCode } from "../../../apis/tenantApi";
import { useNavigate } from "react-router-dom";
import {
  loginLinkClass,
  loginMutedClass,
  loginPrimaryBtnClass,
  loginTitleClass,
} from "../../Login/LoginPageShell";

const CLIENT_CODE_PATTERN = /^GI[A-Z0-9]{4}$/i;

/** Client code used last on this browser (filled in for the next login). */
const savedClientCode = () => {
  const code = String(localStorage.getItem("tenantClientCode") || "").toUpperCase();
  return CLIENT_CODE_PATTERN.test(code) && code !== "GI0000" ? code : "";
};

const UserLoginForm = ({
  isLoginLoading,
  setIsLoginLoading,
  isOtpLoading,
  setIsOtpLoading,
}) => {
  // client code first (step 1), then mobile number (step 2), then OTP (step 3)
  const [step, setStep] = useState(1);
  const [clientCode, setClientCode] = useState(savedClientCode);
  const [companyName, setCompanyName] = useState("");
  const [checkingCode, setCheckingCode] = useState(false);
  const [mobileNumber, setMobileNumber] = useState("");
  const [otpData, setOtpData] = useState("");
  const [otp, setOtp] = useState("");
  // the client's login setting: workers use a password or an OTP, like its admins
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleMobileChange = (dataObject) => {
    setMobileNumber(dataObject.value);
    if (errors.mobileNumber) {
      setErrors((prevErrors) => ({ ...prevErrors, mobileNumber: null }));
    }
  };

  const handleOtpChange = (value) => {
    setOtp(value);
    if (errors.otp) {
      setErrors((prevErrors) => ({ ...prevErrors, otp: null }));
    }
  };


  const goToMobileStep = async () => {
    const code = clientCode.trim().toUpperCase();
    if (!CLIENT_CODE_PATTERN.test(code)) {
      setErrors({ clientCode: "Enter valid client code (e.g. GI1001)" });
      return;
    }
    setCheckingCode(true);
    try {
      const response = await verifyTenantCode(code);
      setCompanyName(response?.data?.name || "");
      setUsePassword(response?.data?.workerLoginMethod === "password");
      setPassword("");
      setErrors({});
      setStep(2);
    } catch (error) {
      setErrors({ clientCode: error.message || "Client code not found" });
    } finally {
      setCheckingCode(false);
    }
  };

  const handleSendOtp = async () => {
    setOtp("");
    if (!clientCode || !/^GI[A-Z0-9]{4}$/i.test(clientCode)) {
      setErrors({ clientCode: "Enter valid client code (e.g. GI1001)" });
      return;
    }
    if (!mobileNumber || mobileNumber.length < 10) {
      setErrors({ mobileNumber: "Please enter a valid mobile number." });
      return;
    }
    setIsOtpLoading(true);
    try {
      const response = await requestOTP(
        mobileNumber,
        clientCode.toUpperCase(),
        "employee"
      );

      setOtpData(response.data);
      if (response?.data?.otp) {
        setOtp(String(response.data.otp));
      }
      setStep(3);
    } catch (error) {
      console.error("Failed to send OTP", error);
    } finally {
      setIsOtpLoading(false);
    }
  };

  const openScanPage = (response) => {
    localStorage.setItem("token", response.data.token);
    const userWithRole = {
      ...response.data.user,
      accountRole: "user",
      clientCode: clientCode.toUpperCase(),
      tenantId: response.data.tenantId,
    };
    localStorage.setItem("user", JSON.stringify(userWithRole));
    localStorage.setItem("tenantClientCode", clientCode.toUpperCase());
    navigate("/user-scan", { replace: true });
  };

  const handlePasswordLogin = async () => {
    if (!mobileNumber || mobileNumber.length < 10) {
      setErrors({ mobileNumber: "Please enter a valid mobile number." });
      return;
    }
    if (!password) {
      setErrors({ password: "Password is required" });
      return;
    }
    setIsLoginLoading(true);
    try {
      const response = await passwordLoginApi({
        clientCode: clientCode.toUpperCase(),
        phoneNumber: mobileNumber,
        password,
        loginType: "employee",
      });
      openScanPage(response);
    } catch (error) {
      setErrors({ password: error.message });
      setPassword("");
    } finally {
      setIsLoginLoading(false);
    }
  };

  const signIn = usePassword ? handlePasswordLogin : handleSendOtp;

  // Enter in a box = the main button of that step
  const onEnter = (action, canRun = true) => (e) => {
    if (e.key === "Enter" && e.target.tagName === "INPUT") {
      e.preventDefault();
      if (canRun) action();
    }
  };

  const handleLogin = async () => {
    if (!otp || otp.length !== 6) {
      setErrors({ otp: "Please enter a valid 6-digit OTP." });
      return;
    }
    setIsLoginLoading(true);
    try {
      const loginData = {
        phoneNumber: mobileNumber,
        otp: otp,
        clientCode: clientCode.toUpperCase(),
        grant_type: "otp",
      };
      const response = await loginUserApi(loginData);
      openScanPage(response);
    } catch (error) {
      console.error("Login failed", error);
    } finally {
      setIsLoginLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-8">
      <div className="text-center mb-8">
        <h2 className={loginTitleClass}>Login</h2>
        {step === 1 ? (
          <div className={loginMutedClass}>
            <p className="mb-1 font-medium text-[#2E241D]">Employee login</p>
            <p>Enter client code</p>
          </div>
        ) : step === 2 ? (
          <div className={loginMutedClass}>
            <p className="mb-1 font-medium text-[#2E241D]">
              {companyName ? `${companyName} · ${clientCode}` : `Client: ${clientCode}`}
            </p>
            <p>{usePassword ? "Sign in with your mobile number and password" : "Enter your registered mobile number"}</p>
          </div>
        ) : (
          <>
            <p className={loginMutedClass}>
              An OTP has been sent to {otpData?.phoneNumber}.
            </p>
          </>
        )}
      </div>

      {step === 1 && (
        <div className="space-y-6" onKeyDown={onEnter(goToMobileStep, !!clientCode && !checkingCode)}>
          <InputElement
            name="Client Code"
            value={clientCode}
            onChange={(v) =>
              setClientCode(v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))
            }
            placeholder="GI1001"
            error={errors.clientCode}
            is_required
          />
          <Button
            variant="primary"
            size="large"
            label={checkingCode ? "Checking..." : "Next"}
            className={loginPrimaryBtnClass}
            onClick={goToMobileStep}
            disabled={!clientCode || checkingCode}
          />
          <div className="text-center mt-4 space-y-2">
            <div>
              <span className="text-sm font-bold text-[#7D766C]">Are you an administrator? </span>
              <button
                type="button"
                className={loginLinkClass}
                onClick={() => navigate("/panel/login")}
              >
                Click here
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6" onKeyDown={onEnter(signIn, !isOtpLoading && !isLoginLoading && !!mobileNumber)}>
          <PhoneInput
            name="Mobile Number"
            value={mobileNumber}
            onChange={handleMobileChange}
            error={errors.mobileNumber}
            is_required={true}
            variant="solid"
            placeholder="Enter mobile number"
            defaultCountry="in"
          />
          {usePassword && (
            <div>
              <InputElement
                name="Password"
                type="password"
                value={password}
                onChange={(d) => setPassword(d?.value ?? d?.target?.value ?? d)}
                error={errors.password}
                is_required={true}
                variant="solid"
                placeholder="Enter password"
                autofill="current-password"
              />
              <p className="mt-2 text-xs text-[#7D766C]">Forgot password? Ask your admin to set a new one.</p>
            </div>
          )}
          <Button
            variant="primary"
            size="large"
            label="Sign In"
            className={loginPrimaryBtnClass}
            onClick={signIn}
            loading={isOtpLoading || isLoginLoading}
            disabled={isOtpLoading || isLoginLoading || !mobileNumber}
          />
          <Button
            variant="outline"
            size="small"
            label="Back"
            className="w-full !text-[#7D766C] !border-[#CFC5B9]"
            onClick={() => setStep(1)}
          />
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6" onKeyDown={onEnter(handleLogin, !isLoginLoading && otp.length === 6)}>
          <InputElement
            name="OTP"
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={handleOtpChange}
            error={errors.otp}
            is_required={true}
            maxLength={6}
            className="tracking-widest"
          />
          <div className="flex items-center gap-2 max-[390px]:flex-col">
            <Button
              variant="outline"
              size="large"
              label="Resend OTP"
              className="w-full focus:!ring-0 !py-3 !px-4 !rounded-xl !text-base whitespace-nowrap !bg-white hover:!bg-[#F5F1EB] !text-[#7D766C] !border-[#CFC5B9]"
              onClick={handleSendOtp}
              loading={isOtpLoading}
              disabled={isOtpLoading}
            />
            <Button
              variant="primary"
              size="large"
              label="Login"
              className={`${loginPrimaryBtnClass} focus:!ring-0 !text-base whitespace-nowrap`}
              onClick={handleLogin}
              loading={isLoginLoading}
              disabled={isLoginLoading || !otp || otp.length !== 6}
            />
          </div>
          <Button
            variant="outline"
            size="small"
            label="Change Mobile Number"
            className="w-full mt-2 !text-[#7D766C] !border-[#CFC5B9]"
            onClick={() => {
              setStep(2);
              setOtp("");
              setErrors({});
            }}
            disabled={isOtpLoading || isLoginLoading}
          />
          <div className="text-center mt-4">
            <span className="text-sm font-bold text-[#7D766C]">Are you an administrator? </span>
            <button
              type="button"
              className={loginLinkClass}
              onClick={() => navigate("/panel/login")}
            >
              Click here
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserLoginForm;
