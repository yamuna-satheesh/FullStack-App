import React, { useEffect, useState } from "react";

function App() {
  const [assets, setAssets] = useState([]);
  const [expanded, setExpanded] = useState({});


  useEffect(() => {
    fetch("http://localhost:5000/api/assets")
      .then((res) => res.json())
      .then((data) => (Array.isArray(data) ? setAssets(data) : setAssets([])))
      .catch(() => setAssets([]));
  }, []);

  const grouped = assets.reduce((acc, a) => {
    if (!acc[a.category]) acc[a.category] = {};
    if (!acc[a.category][a.subcategory]) acc[a.category][a.subcategory] = [];
    acc[a.category][a.subcategory].push(a);
    return acc;
  }, {});

  const categoryTotals = {};
  for (const cat in grouped) {
    categoryTotals[cat] = Object.values(grouped[cat])
      .flat()
      .reduce((sum, a) => sum + (a.balance || 0), 0);
  }

  const toggleExpand = (key) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "20px",
  };
  const thStyle = {
    background: "#f7f9fb",
    textAlign: "left",
    padding: "8px",
    borderBottom: "2px solid #ddd",
  };
  const tdStyle = {
    padding: "6px 8px",
    borderBottom: "1px solid #eee",
  };

  return (
    <div style={{ maxWidth: "900px", margin: "40px auto", fontFamily: "Segoe UI, Arial" }}>
      <h2>Asset Overview</h2>

      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thStyle}>Category / Subcategory / Asset</th>
            <th style={{ ...thStyle, textAlign: "right" }}>Balance</th>
          </tr>
        </thead>
        <tbody>
          {Object.keys(grouped).map((cat) => (
            <React.Fragment key={cat}>
              {/* Category row */}
              <tr
                onClick={() => toggleExpand(cat)}
                style={{
                  background: "#f1f5f9",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                <td style={tdStyle}>
                  {expanded[cat] ? "▾ " : "▸ "} {cat}
                </td>
                <td style={{ ...tdStyle, textAlign: "right" }}>
                  ${categoryTotals[cat].toLocaleString()}
                </td>
              </tr>

              {/* Subcategories */}
              {expanded[cat] &&
                Object.keys(grouped[cat]).map((sub) => {
                  const subTotal = grouped[cat][sub].reduce(
                    (sum, a) => sum + (a.balance || 0),
                    0
                  );
                  return (
                    <React.Fragment key={sub}>
                      <tr style={{ background: "#fafbfc" }}>
                        <td style={{ ...tdStyle, paddingLeft: "25px" }}>
                          ▸ {sub}
                        </td>
                        <td style={{ ...tdStyle, textAlign: "right" }}>
                          ${subTotal.toLocaleString()}
                        </td>
                      </tr>
                      {grouped[cat][sub].map((a) => (
                        <tr key={a.id}>
                          <td style={{ ...tdStyle, paddingLeft: "45px", color: "#333" }}>
                            {a.name}
                          </td>
                          <td style={{ ...tdStyle, textAlign: "right" }}>
                            ${a.balance?.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
