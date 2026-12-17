import React, { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ClientCodeForm from "./ClientCodeForm";
import LoginForm from "./LoginForm";
import OTPVerification from "./OtpVerification";
import LoginPageShell from "./LoginPageShell";
import { useLogin } from "../../hooks/useLogin";
import { enableLocalOtpMode, isLocalOtpMode, passwordLoginApi } from "../../apis/loginApi";
import LoaderComponent from "../common/Loader";

const CLIENT_CODE_PATTERN = /^GI[A-Z0-9]{4}$/i;
const SUPER_ADMIN_TAP_COUNT = 7;
const LOCAL_OTP_TAP_COUNT = 10;
const TAP_RESET_MS = 3000;

const PLATFORM_CLIENT_CODE = "GI0000";

/** Client code used last on this browser (filled in for the next login). */
const savedClientCode = () => {
  const code = String(localStorage.getItem("tenantClientCode") || "").toUpperCase();
  return CLIENT_CODE_PATTERN.test(code) && code !== PLATFORM_CLIENT_CODE ? code : "";
};

const LoginComponent = ({ platformLogin = false }) => {
  const navigate = useNavigate();
  const logoTapRef = useRef({ count: 0, timer: null });
  const illustrationTapRef = useRef({ count: 0, timer: null });
  const [localOtpEnabled, setLocalOtpEnabled] = useState(() => isLocalOtpMode());

  const handleLogoTap = useCallback(() => {
    if (logoTapRef.current.timer) {
      clearTimeout(logoTapRef.current.timer);
    }
    logoTapRef.current.count += 1;

    if (logoTapRef.current.count >= SUPER_ADMIN_TAP_COUNT) {
      logoTapRef.current.count = 0;
      navigate("/super-admin/login");
      return;
    }

    logoTapRef.current.timer = setTimeout(() => {
      logoTapRef.current.count = 0;
      logoTapRef.current.timer = null;
    }, TAP_RESET_MS);
  }, [navigate]);

  const handleIllustrationTap = useCallback(() => {
    if (illustrationTapRef.current.timer) {
      clearTimeout(illustrationTapRef.current.timer);
    }
    illustrationTapRef.current.count += 1;

    if (illustrationTapRef.current.count >= LOCAL_OTP_TAP_COUNT) {
      illustrationTapRef.current.count = 0;
      enableLocalOtpMode();
      setLocalOtpEnabled(true);
      toast.info("Local OTP mode on — OTP will show in response", {
        toastId: "local-otp-mode",
      });
      return;
    }

    illustrationTapRef.current.timer = setTimeout(() => {
      illustrationTapRef.current.count = 0;
      illustrationTapRef.current.timer = null;
    }, TAP_RESET_MS);
  }, []);

  // Every client starts with its client code (step 1), then the phone number (step 2).
  // Super admin login (GI0000) starts on the phone number.
  const [isOtherClientFlow, setIsOtherClientFlow] = useState(!platformLogin);
  const [currentStep, setCurrentStep] = useState(platformLogin ? 2 : 1);
  const [formData, setFormData] = useState({
    clientCode: platformLogin ? PLATFORM_CLIENT_CODE : savedClientCode(),
    company: platformLogin ? "Super Admin" : "",
    username: "",
    password: "",
    phoneNumber: "",
    otp: "",
  });
  const [errors, setErrors] = useState({});
  const [otpData, setOtpData] = useState();
  // How this client's admins log in: "password" or "otp" (from the client code check).
  // Super admin login is always password. In LOCAL mode a developer can switch to OTP.
  const [loginMethod, setLoginMethod] = useState(platformLogin ? "password" : "otp");
  const [useOtpInstead, setUseOtpInstead] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const usePassword = loginMethod === "password" && !useOtpInstead;

  // Shown once after being logged out because the company was deactivated.
  useEffect(() => {
    const notice = sessionStorage.getItem("loginNotice");
    if (notice) {
      sessionStorage.removeItem("loginNotice");
      toast.error(notice, { toastId: "login-notice", autoClose: 8000 });
    }
  }, []);
  const {
    sendOTP,
    loginUser,
    isLoading: isOTPLoading,
    error: OTPError,
  } = useLogin();

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      const code = formData.clientCode?.trim().toUpperCase() || "";
      if (!code) {
        newErrors.clientCode = "Client code is required";
      } else if (!CLIENT_CODE_PATTERN.test(code)) {
        newErrors.clientCode = "Use format GI1001 (GI + 4 characters)";
      }
    }

    if (step === 2) {
      if (!formData.phoneNumber) {
        newErrors.phoneNumber = "Phone Number is required";
      } else if (formData.phoneNumber.length !== 10) {
        newErrors.phoneNumber = "Phone Number must be 10 digits";
      }
      if (usePassword && !formData.password) {
        newErrors.password = "Password is required";
      }
    }

    if (step === 3 && !formData.otp.trim()) {
      newErrors.otp = "OTP is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    if (field === "clientCode") {
      const normalized = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      setFormData((prev) => ({
        ...prev,
        [field]: normalized,
      }));

      if (errors.clientCode) {
        setErrors((prev) => ({ ...prev, clientCode: "" }));
      }
      return;
    }

    if (field === "phoneNumber") {
      const numericValue = value.replace(/[^0-9]/g, "");

      setFormData((prev) => ({
        ...prev,
        [field]: numericValue,
      }));

      if (!numericValue) {
        setErrors((prev) => ({
          ...prev,
          phoneNumber: "Phone Number is required",
        }));
      } else if (numericValue.length !== 10) {
        setErrors((prev) => ({
          ...prev,
          phoneNumber: "Phone Number must be 10 digits",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          phoneNumber: "",
        }));
      }
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleLogin = async (passwordResponse) => {
    if (!passwordResponse && !validateStep(currentStep)) return;

    toast.dismiss("otp-status");
    try {
      const response =
        passwordResponse ||
        (await loginUser({
          ...formData,
        }));
      const userWithRole = {
        ...response.data,
        accountRole: response.data?.accountRole || "admin",
      };
      localStorage.setItem("user", JSON.stringify(userWithRole));
      localStorage.setItem("tenantClientCode", userWithRole.clientCode || formData.clientCode);
      localStorage.setItem("token", userWithRole.token || response?.data?.token);
      setFormData({
        clientCode: platformLogin ? PLATFORM_CLIENT_CODE : savedClientCode(),
        company: platformLogin ? "Super Admin" : "",
        username: "",
        password: "",
        phoneNumber: "",
        otp: "",
      });
      setIsOtherClientFlow(!platformLogin);
      setCurrentStep(platformLogin ? 2 : 1);
      setOtpData({});
      if (userWithRole.accountRole === "superadmin") {
        window.location.replace("/super-admin");
        return;
      }
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handlePasswordLogin = async () => {
    setPwLoading(true);
    try {
      const response = await passwordLoginApi({
        clientCode: formData.clientCode,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
      });
      await handleLogin(response);
    } catch (error) {
      setErrors((prev) => ({ ...prev, password: error?.message || "Login failed" }));
      setFormData((prev) => ({ ...prev, password: "" }));
    } finally {
      setPwLoading(false);
    }
  };

  const handleNextStep = async (nextStep) => {
    if (validateStep(currentStep)) {
      if (nextStep === 3 && usePassword) {
        await handlePasswordLogin();
      } else if (nextStep === 3) {
        toast.dismiss("otp-status");
        toast.dismiss("login-status");
        try {
          const response = await sendOTP(formData.phoneNumber, formData.clientCode, 'admin');
          setOtpData(response?.data);
          if (response?.data?.otp) {
            setFormData((prev) => ({ ...prev, otp: String(response.data.otp) }));
          }
          setCurrentStep(nextStep);
        } catch (error) {
          setErrors((prev) => ({
            ...prev,
            phoneNumber: error?.message || "Failed to send OTP. Please try again.",
          }));
        }
      } else if (currentStep === 3) {
        await handleLogin();
      } else {
        setCurrentStep(nextStep);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateStep(currentStep)) {
    }
  };


  const handlePreviousStep = () => {
    setCurrentStep((prev) => {
      if (prev === 3) return 2;
      if (prev === 2 && isOtherClientFlow) return 1;
      return prev;
    });

    setFormData((prev) => ({
      ...prev,
      otp: "",
    }));
  };

  const renderCurrentStep = () => {
    const commonProps = {
      formData,
      errors,
      onChange: handleChange,
      onNextStep: handleNextStep,
      onPrevious: handlePreviousStep,
      onSubmit: handleSubmit,
      otpData: otpData,
      isOTPLoading,
    };

    switch (currentStep) {
      case 1:
        return (
          <ClientCodeForm
            {...commonProps}
            onLogoTap={handleLogoTap}
            showBackToDefault={false}
            onTenantVerified={(data) => {
              setFormData((prev) => ({ ...prev, company: data?.name || "", password: "" }));
              setLoginMethod(data?.loginMethod === "password" ? "password" : "otp");
              setUseOtpInstead(false);
            }}
          />
        );
      case 2:
        return (
          <LoginForm
            {...commonProps}
            showBack={isOtherClientFlow}
            isDefaultTenant={platformLogin}
            onOtherClientLogin={undefined}
            platformLogin={platformLogin}
            usePassword={usePassword}
            isOTPLoading={isOTPLoading || pwLoading}
            canUseOtp={loginMethod === "password" && localOtpEnabled}
            onToggleOtp={() => {
              setUseOtpInstead((v) => !v);
              setErrors({});
            }}
          />
        );
      case 3:
        return <OTPVerification {...commonProps} />;
      default:
        return <ClientCodeForm {...commonProps} />;
    }
  };

  return (
    <>
      {(isOTPLoading || pwLoading) && <LoaderComponent size={56} />}
      <LoginPageShell
        onBrandTap={handleLogoTap}
        onIllustrationTap={handleIllustrationTap}
        showLocalBadge={localOtpEnabled}
      >
        {renderCurrentStep()}
      </LoginPageShell>
    </>
  );
};

export default LoginComponent;
