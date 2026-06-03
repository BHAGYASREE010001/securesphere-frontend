import { useState } from 'react';
import axios from 'axios';

function OTPPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const fileId = localStorage.getItem('fileId');

  const sendOTP = async () => {
    try {
      setLoading(true);
      await axios.post(`http://localhost:5000/api/files/${fileId}/otp`, {
        email: email
      });
      setOtpSent(true);
      alert('OTP sent to your email!');
    } catch (error) {
      alert('Failed to send OTP! Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    try {
      setLoading(true);

      const response = await axios.post(
        `http://localhost:5000/api/files/${fileId}/verify`,
        { email: email, otp: otp },
        { responseType: 'blob' }
      );

      // Get MIME type
      const mimeType = response.headers['content-type'];

      // Get filename
      const contentDisposition = response.headers['content-disposition'];
      let fileName = 'downloaded-file';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match && match[1]) {
          fileName = match[1];
        }
      }

      // Download file with correct type
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: mimeType })
      );
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      alert('✅ File Downloaded Successfully!');

    } catch (error) {
      alert('Wrong OTP or file expired! Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      backgroundColor: "#0d0d1a",
      fontFamily: "Arial", 
      display: "flex", 
      flexDirection: "column",
      alignItems: "center", 
      justifyContent: "center" 
    }}>
      <div style={{ 
        backgroundColor: "#1a1a2e", 
        borderRadius: "16px",
        padding: "40px", 
        width: "100%", 
        maxWidth: "500px",
        boxShadow: "0 0 30px rgba(0,212,255,0.1)" 
      }}>
        <h1 style={{ color: "#00d4ff", textAlign: "center" }}>
          🔐 Verify Your Identity
        </h1>
        <p style={{ color: "#888", textAlign: "center" }}>
          Enter your email to receive OTP
        </p>

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ 
            width: "100%", 
            padding: "12px", 
            marginTop: "20px",
            borderRadius: "8px", 
            border: "1px solid #333",
            backgroundColor: "#0d0d1a", 
            color: "#fff",
            fontSize: "16px",
            outline: "none"
          }}
        />

        {!otpSent ? (
          <button
            onClick={sendOTP}
            disabled={loading || !email}
            style={{
              width: "100%",
              padding: "12px",
              marginTop: "20px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: email ? "#00d4ff" : "#333",
              color: "#0d0d1a",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: email ? "pointer" : "not-allowed",
              transition: "all 0.3s"
            }}
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
        ) : (
          <>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                marginTop: "20px",
                borderRadius: "8px",
                border: "1px solid #333",
                backgroundColor: "#0d0d1a",
                color: "#fff",
                fontSize: "16px",
                outline: "none"
              }}
            />
            <button
              onClick={verifyOTP}
              disabled={loading || !otp}
              style={{
                width: "100%",
                padding: "12px",
                marginTop: "20px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: otp ? "#00d4ff" : "#333",
                color: "#0d0d1a",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: otp ? "pointer" : "not-allowed",
                transition: "all 0.3s"
              }}
            >
              {loading ? "Verifying..." : "Verify & Download"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default OTPPage;