import { describe, expect, it } from "vitest";
import { legacyRedirect } from "@/legacy-redirects";

const go = (url: string, host?: string) => {
  const request = new Request(url, host ? { headers: { "x-forwarded-host": host } } : undefined);
  const response = legacyRedirect(request);
  return response && { status: response.status, to: response.headers.get("location") };
};

describe("old easycleanfacility.in links", () => {
  it.each([
    ["/", "/"],
    ["/default.aspx?AspxAutoDetectCookieSupport=1", "/"],
    ["/about.aspx", "/about"],
    ["/About.aspx", "/about"],
    ["/testimonials.aspx", "/about"],
    ["/contact.aspx", "/contact"],
    ["/appointment.aspx", "/contact"],
    ["/career.aspx", "/careers"],
    ["/faq.aspx", "/faq"],
    ["/services.aspx", "/services"],
    ["/service-page-4.html", "/services"],
    ["/blog-posts.html", "/blog"],
    ["/servicepage.aspx?typ=Commercial%20Cleaning", "/commercial-cleaning"],
    ["/servicepage.aspx?typ=%D0%A1arpet%20%D0%A1leaning", "/specialised-cleaning"],
    ["/servicepage.aspx?typ=Deep%20Cleaning", "/specialised-cleaning"],
    ["/servicepage.aspx?typ=Window%20Cleaning", "/specialised-cleaning"],
    ["/servicepage.aspx?typ=Residential%20Cleaning", "/housekeeping-services"],
    ["/servicepage.aspx?typ=Payroll%20Admin%20and%20Management", "/manpower-payroll"],
    ["/servicepage.aspx?typ=HR-Compliances%20Management", "/manpower-payroll"],
    ["/servicepage.aspx?typ=Manpower%20Out%20Sourcing", "/manpower-payroll"],
    ["/servicepage.aspx?typ=Integrated%20Facility", "/integrated-facility-management"],
    ["/servicepage.aspx?typ=Plumbing", "/integrated-facility-management"],
    ["/servicepage.aspx?typ=Security%20Guard", "/services"],
    ["/gallery-old.aspx", "/"],
    ["/WebResource.axd?d=x", "/"],
    ["/robots.txt", "/robots.txt"],
    ["/pest-control", "/pest-control"],
  ])("%s → %s", (path, target) => {
    expect(go(`https://www.easycleanfacility.in${path}`)).toEqual({
      status: 301,
      to: `https://www.ecfsindia.com${target}`,
    });
  });

  it("redirects the bare domain too", () => {
    expect(go("https://easycleanfacility.in/about.aspx")?.to).toBe(
      "https://www.ecfsindia.com/about",
    );
  });

  it("reads the host Vercel forwards", () => {
    expect(go("http://localhost/contact.aspx", "easycleanfacility.in")?.to).toBe(
      "https://www.ecfsindia.com/contact",
    );
  });

  it("leaves the new domain and local development alone", () => {
    expect(go("https://www.ecfsindia.com/about.aspx")).toBeNull();
    expect(go("http://localhost:8080/")).toBeNull();
    expect(go("https://website-abc.vercel.app/contact")).toBeNull();
  });
});
