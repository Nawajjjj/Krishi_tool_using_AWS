import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { s3Client } from "../aws-config";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";

function ListEquipment() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    ownerName: "",
    mobileNumber: "",
    location: "",
    eqType: "",
    eqBrand: "",
    eqPrice: "",
    eqCondition: "Excellent",
    eqStatus: "Available",
    eqDesc: "",
    eqPhoto: ""
  });
  const [mobileError, setMobileError] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, eqPhoto: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e) => {
    const { id, value, type, name } = e.target;
    if (type === "radio") {
      setFormData(prev => ({ ...prev, [name]: value }));
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    const mobile = formData.mobileNumber;
    if(!/^[0-9]{10}$/.test(mobile)) {
        setMobileError(true);
        return;
    }
    setMobileError(false);

    const price = parseFloat(formData.eqPrice);
    if(price <= 0) {
        alert("Rent price must be greater than 0.");
        return;
    }

    // Get Data
    const newItem = {
        owner: formData.ownerName,
        mobile: mobile,
        location: formData.location,
        type: formData.eqType,
        brand: formData.eqBrand,
        price: price,
        condition: formData.eqCondition,
        status: formData.eqStatus,
        desc: formData.eqDesc,
        photo: formData.eqPhoto
    };

    const bucketName = import.meta.env.VITE_AWS_S3_BUCKET;
    const dbKey = 'database.json';
    
    let existingData = [];
    
    // 1. Download existing data from AWS S3
    try {
      const getCommand = new GetObjectCommand({ Bucket: bucketName, Key: dbKey });
      const s3Data = await s3Client.send(getCommand);
      const str = await s3Data.Body.transformToString('utf-8');
      existingData = JSON.parse(str);
    } catch (err) {
      console.log("No existing online DB found. Creating a new one...");
    }

    // 2. Add new item
    existingData.push(newItem);

    // 3. Upload back to AWS S3
    try {
      const putCommand = new PutObjectCommand({
        Bucket: bucketName,
        Key: dbKey,
        Body: JSON.stringify(existingData),
        ContentType: "application/json"
      });
      await s3Client.send(putCommand);

      // Success
      alert("Aapka equipment AWS S3 par save ho gaya! ☁️🎉");
      navigate("/equipment");
    } catch (err) {
      console.error("AWS S3 Upload Error:", err);
      alert(`Error connecting to S3: ${err.message || err.name}. Check Console for details.`);
    }
  };

  return (
    <section id="list-equipment">
      <h2 className="section-title">Apna Equipment List Karein</h2>
      <div className="form-container">
        <form id="equipment-form" onSubmit={handleSubmit}>
          <div className="grid-2-col">
            <div className="form-group">
                <label>Owner Name *</label>
                <input type="text" id="ownerName" className="form-control" required value={formData.ownerName} onChange={handleChange} />
            </div>
            <div className="form-group">
                <label>Mobile Number *</label>
                <input type="tel" id="mobileNumber" className="form-control" pattern="[0-9]{10}" title="10 digit mobile number" required value={formData.mobileNumber} onChange={handleChange} />
                {mobileError && <div className="error-msg" id="mobileError" style={{display: 'block'}}>Sirf 10 digit ka number valid hai.</div>}
            </div>
          </div>

          <div className="form-group">
            <label>Village / District *</label>
            <input type="text" id="location" className="form-control" required value={formData.location} onChange={handleChange} />
          </div>

          <div className="grid-2-col">
            <div className="form-group">
                <label>Equipment Type *</label>
                <select id="eqType" className="form-control" required value={formData.eqType} onChange={handleChange}>
                    <option value="">Select Type...</option>
                    <option value="Tractor">Tractor</option>
                    <option value="Rotavator">Rotavator</option>
                    <option value="Seed Drill">Seed Drill</option>
                    <option value="Sprayer">Sprayer</option>
                    <option value="Water Pump">Water Pump</option>
                    <option value="Harvester">Harvester (Combine)</option>
                    <option value="Thresher">Thresher</option>
                    <option value="Cultivator">Cultivator</option>
                    <option value="Power Tiller">Power Tiller</option>
                    <option value="Other">Other</option>
                </select>
            </div>
            <div className="form-group">
                <label>Equipment Brand/Model *</label>
                <input type="text" id="eqBrand" className="form-control" required value={formData.eqBrand} onChange={handleChange} />
            </div>
          </div>

          <div className="grid-2-col">
            <div className="form-group">
                <label>Daily Rent Price (₹) *</label>
                <input type="number" id="eqPrice" className="form-control" min="1" required value={formData.eqPrice} onChange={handleChange} />
            </div>
            <div className="form-group">
                <label>Equipment Condition *</label>
                <select id="eqCondition" className="form-control" required value={formData.eqCondition} onChange={handleChange}>
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Average">Average</option>
                </select>
            </div>
          </div>

          <div className="form-group">
            <label>Availability Status *</label>
            <div className="radio-group">
                <label>
                  <input type="radio" name="eqStatus" value="Available" checked={formData.eqStatus === "Available"} onChange={handleChange} /> 
                  Available Now ✅
                </label>
                <label>
                  <input type="radio" name="eqStatus" value="Not Available" checked={formData.eqStatus === "Not Available"} onChange={handleChange} /> 
                  Not Available ❌
                </label>
            </div>
          </div>

          <div className="form-group">
            <label>Upload Photo (Optional)</label>
            <input type="file" id="eqPhoto" className="form-control" accept="image/*" onChange={handleImageChange} />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea id="eqDesc" className="form-control" rows="3" placeholder="Equipment ke baare mein aur details bataein..." value={formData.eqDesc} onChange={handleChange}></textarea>
          </div>

          <div className="text-center mt-1">
            <button type="submit" className="btn btn-primary" style={{width: "100%", fontSize: "1.2rem"}}>List Karo ✅</button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default ListEquipment;