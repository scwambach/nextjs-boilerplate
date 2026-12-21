import { render, screen } from "@testing-library/react";
import Videos from "./index";

describe("Videos", () => {
  it("renders each video and the button", () => {
    render(
      <Videos
        heading="Watch"
        items={[
          { url: "/a.mp4", title: "One" },
          { url: "/b.mp4", title: "Two" },
        ]}
        button={{ label: "All videos", href: "/videos" }}
      />,
    );
    expect(screen.getByLabelText("One")).toBeInTheDocument();
    expect(screen.getByLabelText("Two")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(screen.getByRole("link", { name: "All videos" })).toBeInTheDocument();
  });
});
