import { useState } from "react";
import axios from "axios";

const ConnectForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/form", {
        name,
        email,
      });
      alert(response.data.message);
    } catch (error) {
      console.error("❌ Error sending data:", error);
      alert("Failed to send data to backend!");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Connect Frontend with Backend</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default ConnectForm;
