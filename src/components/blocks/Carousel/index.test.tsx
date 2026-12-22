import { act, fireEvent, render, screen } from "@testing-library/react";
import Carousel from "./index";

const items = [{ heading: "One" }, { heading: "Two" }];
const getSlide = (name: string) =>
  screen.getByText(name).closest(".carousel-slide");
const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));

describe("Carousel", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
  });
  afterEach(() => jest.useRealTimers());

  it("moves through the slides and loops", () => {
    render(<Carousel items={items} interval={1000} />);
    expect(getSlide("One")).not.toHaveAttribute("inert");
    expect(getSlide("Two")).toHaveAttribute("inert");
    wait(1000);
    expect(getSlide("Two")).not.toHaveAttribute("inert");
    wait(1000);
    expect(getSlide("One")).not.toHaveAttribute("inert");
  });

  it("waits while hovered or focused", () => {
    render(<Carousel items={items} interval={1000} />);
    const carousel = screen.getByRole("region", { name: "Featured" });
    fireEvent.mouseEnter(carousel);
    wait(5000);
    expect(getSlide("One")).not.toHaveAttribute("inert");
    fireEvent.mouseLeave(carousel);
    wait(1000);
    expect(getSlide("Two")).not.toHaveAttribute("inert");

    fireEvent.focus(carousel);
    wait(5000);
    expect(getSlide("Two")).not.toHaveAttribute("inert");
    fireEvent.blur(carousel);
    wait(1000);
    expect(getSlide("One")).not.toHaveAttribute("inert");
  });

  it("can be paused and moved by hand", () => {
    render(<Carousel items={items} interval={1000} />);
    fireEvent.click(screen.getByRole("button", { name: "Pause slides" }));
    wait(5000);
    expect(getSlide("One")).not.toHaveAttribute("inert");
    expect(
      screen.getByRole("button", { name: "Play slides" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Go to slide 2" }));
    expect(getSlide("Two")).not.toHaveAttribute("inert");
  });

  it("hides the controls for one slide", () => {
    render(<Carousel items={[items[0]]} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
