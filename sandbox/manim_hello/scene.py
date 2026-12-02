"""Minimal 3-second Manim CE smoke test with Arabic typography using Amiri font."""

from manim import (
    BLUE_C,
    DOWN,
    GOLD_C,
    UP,
    FadeIn,
    FadeOut,
    Line,
    Scene,
    Text,
    VGroup,
    Write,
)


class ArabicHelloScene(Scene):
    """Renders a 3-second Arabic title card to verify Manim + Pango + Amiri font."""

    def construct(self) -> None:
        self.camera.background_color = "#0B1020"

        title = Text(
            "مرحباً بك في مختبر وقّاد السحابي",
            font="Amiri",
            font_size=56,
            color=GOLD_C,
        )
        divider = Line(start=[-3.5, 0, 0], end=[3.5, 0, 0], color=BLUE_C, stroke_width=3)
        subtitle = Text(
            "Waqqad Cloud Lab — Manim CE Smoke Test",
            font="Amiri",
            font_size=28,
            color="#E2E8F0",
        )

        group = VGroup(title, divider, subtitle).arrange(DOWN, buff=0.35)
        group.shift(UP * 0.1)

        # Total duration: ~3.0 seconds
        self.play(Write(title, run_time=1.0), FadeIn(divider, run_time=0.6))
        self.play(FadeIn(subtitle, shift=UP * 0.2, run_time=0.6))
        self.wait(0.8)
        self.play(FadeOut(group, run_time=0.6))
