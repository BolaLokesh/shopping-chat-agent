import React, { useState } from "react";
import ChatBox from "./components/ChatBox";
import ProductCard from "./components/ProductCard";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [products, setProducts] = useState([]);

  const sendMessage = async (msg) => {
    const userMsg = { sender: "user", text: msg };
    setMessages((prev) => [...prev, userMsg]);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg }),
    });
    const data = await res.json();

    const botMsg = { sender: "bot", text: data.reply };
    setMessages((prev) => [...prev, botMsg]);
    setProducts(data.data || []);
  };

  return (
    <div className="app">
      <h1>📱 AI Mobile Shopping Assistant</h1>
      <ChatBox messages={messages} onSend={sendMessage} />
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
