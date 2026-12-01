import Link from "next/link";
import { Mail, Phone, ExternalLink, Users, ArrowRight } from "lucide-react";

type Customer = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  stats: {
    orders: number;
    spent: number;
    lastOrder: string | null;
  };
};

export default function CustomerTable({ customers }: { customers: Customer[] }) {
  if (customers.length === 0) {
    return (
      <div style={{ padding: "48px 24px", borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Users style={{ width: 24, height: 24, color: "var(--ink2)" }} />
        </div>
        <h3 style={{ font: "700 18px Archivo,sans-serif", color: "var(--ink)", margin: "0 0 8px" }}>No customers found</h3>
        <p style={{ font: "400 13px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
          Customers will appear here once they create accounts.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block" style={{ borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg2)", borderBottom: "1px solid var(--line)" }}>
                {["Customer", "Contact", "Orders", "Total Spent", "Joined", "Actions"].map((h, i) => (
                  <th key={h} style={{ padding: "12px 16px", font: "600 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--ink2)", textAlign: i === 5 ? "right" : "left" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customers.map((customer, idx) => {
                const initials = (customer.full_name || customer.email || "?").charAt(0).toUpperCase();
                return (
                  <tr key={customer.id} style={{ borderBottom: idx < customers.length - 1 ? "1px solid var(--line)" : "none" }}>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        {customer.avatar_url ? (
                          <img
                            src={customer.avatar_url}
                            alt={customer.full_name || ""}
                            style={{ width: 38, height: 38, borderRadius: 10, objectFit: "cover", border: "1px solid var(--line)", flexShrink: 0 }}
                          />
                        ) : (
                          <div style={{ width: 38, height: 38, borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", font: "700 14px Archivo,sans-serif", color: "var(--ink2)", flexShrink: 0 }}>
                            {initials}
                          </div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <Link
                            href={`/admin/customers/${customer.id}`}
                            style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", textDecoration: "none", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                          >
                            {customer.full_name || "Unnamed"}
                          </Link>
                          {customer.stats.lastOrder && (
                            <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0" }}>
                              Last order: {new Date(customer.stats.lastOrder).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        {customer.email && (
                          <p style={{ display: "flex", alignItems: "center", gap: 6, font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            <Mail style={{ width: 11, height: 11, flexShrink: 0 }} />
                            {customer.email}
                          </p>
                        )}
                        {customer.phone && (
                          <p style={{ display: "flex", alignItems: "center", gap: 6, font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
                            <Phone style={{ width: 11, height: 11, flexShrink: 0 }} />
                            {customer.phone}
                          </p>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px", font: `600 13px Archivo,sans-serif`, color: customer.stats.orders > 0 ? "var(--ink)" : "var(--ink2)", fontVariantNumeric: "tabular-nums" }}>
                      {customer.stats.orders}
                    </td>
                    <td style={{ padding: "14px 16px", font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                      Tk{customer.stats.spent.toLocaleString()}
                    </td>
                    <td style={{ padding: "14px 16px", font: "400 11px Archivo,sans-serif", color: "var(--ink2)", fontVariantNumeric: "tabular-nums" }}>
                      {new Date(customer.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                    </td>
                    <td style={{ padding: "14px 16px", textAlign: "right" }}>
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "500 11px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", padding: "7px 14px", borderRadius: 10, background: "var(--bg2)", border: "1px solid var(--line)", color: "var(--ink2)", textDecoration: "none" }}
                      >
                        <ExternalLink style={{ width: 12, height: 12 }} />
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {customers.map((customer) => {
          const initials = (customer.full_name || customer.email || "?").charAt(0).toUpperCase();
          return (
            <Link
              key={customer.id}
              href={`/admin/customers/${customer.id}`}
              style={{ display: "block", padding: 16, borderRadius: 18, background: "var(--bg)", border: "1px solid var(--line)", textDecoration: "none" }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                {customer.avatar_url ? (
                  <img
                    src={customer.avatar_url}
                    alt={customer.full_name || ""}
                    style={{ width: 44, height: 44, borderRadius: 12, objectFit: "cover", border: "1px solid var(--line)", flexShrink: 0 }}
                  />
                ) : (
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--bg2)", border: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", font: "700 16px Archivo,sans-serif", color: "var(--ink2)", flexShrink: 0 }}>
                    {initials}
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ font: "500 13px Archivo,sans-serif", color: "var(--ink)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {customer.full_name || "Unnamed"}
                  </p>
                  {customer.stats.lastOrder && (
                    <p style={{ font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: "2px 0 0" }}>
                      Last order {new Date(customer.stats.lastOrder).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  )}
                </div>
                <ArrowRight style={{ width: 14, height: 14, color: "var(--ink2)", flexShrink: 0 }} />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 12 }}>
                {customer.email && (
                  <p style={{ display: "flex", alignItems: "center", gap: 6, font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    <Mail style={{ width: 11, height: 11, flexShrink: 0 }} />
                    {customer.email}
                  </p>
                )}
                {customer.phone && (
                  <p style={{ display: "flex", alignItems: "center", gap: 6, font: "400 11px Archivo,sans-serif", color: "var(--ink2)", margin: 0 }}>
                    <Phone style={{ width: 11, height: 11, flexShrink: 0 }} />
                    {customer.phone}
                  </p>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                <div>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 2 }}>Orders</p>
                  <p style={{ font: "600 13px Archivo,sans-serif", color: customer.stats.orders > 0 ? "var(--ink)" : "var(--ink2)", fontVariantNumeric: "tabular-nums", margin: 0 }}>
                    {customer.stats.orders}
                  </p>
                </div>
                <div>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 2 }}>Spent</p>
                  <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    Tk{customer.stats.spent.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p style={{ font: "500 10px Archivo,sans-serif", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink2)", marginBottom: 2 }}>Joined</p>
                  <p style={{ font: "600 13px Archivo,sans-serif", color: "var(--ink)", fontVariantNumeric: "tabular-nums", margin: 0 }}>
                    {new Date(customer.created_at).toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
