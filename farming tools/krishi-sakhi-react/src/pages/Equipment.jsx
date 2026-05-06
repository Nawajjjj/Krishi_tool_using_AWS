import { useState, useEffect } from "react";
import { s3Client } from "../aws-config";
import { GetObjectCommand } from "@aws-sdk/client-s3";

// Initial dummy data as fallback
const dummyData = [
  {
      type: "Tractor", brand: "Mahindra 275 DI TU", owner: "Ramesh Kumar", mobile: "9876543210", 
      location: "Ajmer, Rajasthan", price: "800", condition: "Good", status: "Available", desc: ""
  },
  {
      type: "Sprayer", brand: "Honda Knapsack", owner: "Suresh Patel", mobile: "8765432109", 
      location: "Jaipur, Rajasthan", price: "150", condition: "Excellent", status: "Available", desc: ""
  },
  {
      type: "Water Pump", brand: "Kirloskar 5HP", owner: "Mohan Singh", mobile: "7654321098", 
      location: "Bikaner, Rajasthan", price: "200", condition: "Good", status: "Not Available", desc: ""
  }
];

function getEmojiForType(type) {
  const map = {
      "Tractor": "🚜",
      "Sprayer": "💊",
      "Water Pump": "💧",
      "Seed Drill": "🌱",
      "Harvester": "🌾",
      "Thresher": "🌾",
      "Rotavator": "🔧",
      "Cultivator": "🔧",
      "Power Tiller": "🚜"
  };
  return map[type] || "⚙️";
}

function getConditionColor(condition) {
  if(condition === "Excellent") return "badge-green";
  if(condition === "Good") return "badge-yellow";
  return "badge-orange";
}

function contactOwner(name, phone) {
  alert(`Contact ${name} at: ${phone}`);
}

function Equipment() {
  const [equipmentData, setEquipmentData] = useState([]);

  useEffect(() => {
    const fetchFromS3 = async () => {
      const bucketName = import.meta.env.VITE_AWS_S3_BUCKET;
      try {
        const command = new GetObjectCommand({ Bucket: bucketName, Key: 'database.json' });
        const response = await s3Client.send(command);
        const str = await response.Body.transformToString('utf-8');
        const data = JSON.parse(str);
        setEquipmentData(data.reverse());
      } catch (err) {
        console.log("No data found in S3 or access denied, loading dummy data.");
        setEquipmentData([...dummyData].reverse());
      }
    };
    
    fetchFromS3();
  }, []);

  return (
    <section id="equipment-list">
      <h2 className="section-title">Available Equipment 🚜</h2>
      <div className="equipment-grid" id="equipmentCardsGrid">
        {equipmentData.map((item, index) => {
          const statusClass = item.status === "Available" ? "badge-available" : "badge-unavailable";
          const checkIcon = item.status === "Available" ? "✅" : "❌";

          return (
            <div className="eq-card" key={index}>
              {item.photo ? (
                <div className="eq-header" style={{ padding: 0, overflow: 'hidden' }}>
                  <img src={item.photo} alt={item.type} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />
                </div>
              ) : (
                <div className="eq-header">{getEmojiForType(item.type)}</div>
              )}
              <div className="eq-body">
                  <div className="eq-title">{item.brand} ({item.type})</div>
                  <div className="eq-detail"><strong>👨‍🌾 Owner:</strong> <span>{item.owner}</span></div>
                  <div className="eq-detail"><strong>📍 Location:</strong> <span>{item.location}</span></div>
                  
                  <div className="mt-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className={`badge ${getConditionColor(item.condition)}`}>Cond: {item.condition}</span>
                      <span className={`badge ${statusClass}`}>{item.status} {checkIcon}</span>
                  </div>
                  
                  <div className="eq-price">₹{item.price} / day</div>
              </div>
              <div className="eq-footer">
                  <button className="btn btn-outline" onClick={() => contactOwner(item.owner, item.mobile)}>
                      📞 Contact Owner
                  </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Equipment;