import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Form, Input, Select, Button, Typography, message } from "antd";
import { backgroundImages } from "./config/backgrounds";
import { loginAPI, parseLoginResponse, setSession, normalizeRole } from "./config/api";

const { Title, Text } = Typography;
const { Option } = Select;

const Login = ({ setUserRole }) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (values) => {
    setSubmitting(true);
    try {
      const raw = await loginAPI(values.email, values.password);
      const session = parseLoginResponse(raw);
      if (!session.token) {
        message.error("Login did not return a token. Check your backend response.");
        return;
      }
      const selected = normalizeRole(values.role);
      const serverRole = session.role;
      if (serverRole && selected && serverRole !== selected) {
        message.error("Selected role does not match this account.");
        return;
      }
      const role = serverRole || selected;
      if (!role) {
        message.error("Could not determine user role. Your backend should return a role field.");
        return;
      }
      setSession({
        token: session.token,
        username: session.username || values.email,
        role,
        userId: session.userId,  
      });
      setUserRole(role);
      navigate(`/${role}`);
    } catch (err) {
      message.error(err.message || "Login failed. Is the API running on port 8080?");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>
      {/* Left Branding Side */}
      <div style={{ flex: 1, backgroundColor: "#2563eb", display: "flex", flexDirection: "column", justifyContent: "center", padding: "48px", color: "white" }} className="auth-left-pane">
        <Typography.Title style={{ color: "white", fontFamily: "'Outfit', sans-serif", fontSize: "48px", margin: 0 }}>MutualFund IQ</Typography.Title>
        <Typography.Text style={{ color: "rgba(255,255,255,0.8)", fontSize: "18px", marginTop: "16px", maxWidth: "400px" }}>
          Smarter investing starts here. Manage your portfolio, track funds, and plan your financial future with ease.
        </Typography.Text>
      </div>

      {/* Right Form Side */}
      <div style={{ flex: 1, backgroundColor: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", padding: "32px" }}>
        <div style={{ width: "100%", maxWidth: "400px" }}>
          <Title level={3} style={{ marginBottom: 8, fontWeight: 700, fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.02em" }}>
            Welcome Back
          </Title>
          <Text type="secondary" style={{ display: "block", marginBottom: 32, fontSize: 14 }}>
            Sign in to your account to continue
          </Text>

          <Form form={form} layout="vertical" onFinish={handleLogin} requiredMark={false}>
            <Form.Item
              name="email"
              label={<span style={{ fontWeight: 500 }}>Email</span>}
              rules={[
                { required: true, message: "Enter email" },
                { type: "email", message: "Enter a valid email" },
              ]}
            >
              <Input placeholder="you@example.com" size="large" autoComplete="email" />
            </Form.Item>
            <Form.Item
              name="password"
              label={<span style={{ fontWeight: 500 }}>Password</span>}
              rules={[{ required: true, message: "Enter password" }]}
            >
              <Input.Password placeholder="Password" size="large" />
            </Form.Item>
            <Form.Item
              name="role"
              label={<span style={{ fontWeight: 500 }}>Role</span>}
              rules={[{ required: true, message: "Select role" }]}
            >
              <Select placeholder="Select role" size="large">
                <Option value="admin">Admin</Option>
                <Option value="analyst">Analyst</Option>
                <Option value="advisor">Advisor</Option>
                <Option value="investor">Investor</Option>
              </Select>
            </Form.Item>
            <Form.Item style={{ marginBottom: 0, marginTop: 32 }}>
              <Button type="primary" htmlType="submit" block size="large" style={{ height: 44, fontWeight: 600 }} loading={submitting}>
                Sign in
              </Button>
            </Form.Item>
          </Form>

          <Text type="secondary" style={{ display: "block", textAlign: "center", marginTop: 24 }}>
            Don't have an account?{" "}
            <Button type="link" style={{ padding: 0, fontWeight: 600 }} onClick={() => navigate("/signup")}>
              Sign up
            </Button>
          </Text>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .auth-left-pane {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;