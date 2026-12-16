import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch


def draw_box(ax, x, y, w, h, title, subtitle, facecolor, edgecolor, title_color="#111827"):
    box = FancyBboxPatch(
        (x, y),
        w,
        h,
        boxstyle="round,pad=0.02,rounding_size=0.03",
        facecolor=facecolor,
        edgecolor=edgecolor,
        linewidth=1.8,
    )
    ax.add_patch(box)
    ax.text(
        x + w / 2,
        y + h * 0.63,
        title,
        ha="center",
        va="center",
        fontsize=10.5,
        fontweight="bold",
        color=title_color,
        family="sans-serif",
    )
    if subtitle:
        ax.text(
            x + w / 2,
            y + h * 0.30,
            subtitle,
            ha="center",
            va="center",
            fontsize=8.2,
            color="#4B5563",
            family="sans-serif",
        )


def draw_arrow(ax, x1, y1, x2, y2, label="", color="#059669"):
    ax.annotate(
        "",
        xy=(x2, y2),
        xytext=(x1, y1),
        arrowprops=dict(arrowstyle="-|>", color=color, lw=1.8, mutation_scale=14),
    )
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(
            mx,
            my + 0.02,
            label,
            ha="center",
            va="bottom",
            fontsize=7.8,
            fontweight="bold",
            color=color,
            bbox=dict(boxstyle="round,pad=0.18", facecolor="#FFFFFF", edgecolor="none", alpha=0.88),
        )


def make_architecture_diagram(out_path: str) -> None:
    fig, ax = plt.subplots(figsize=(12, 6.5), dpi=200)
    fig.patch.set_facecolor("#FAF9F6")
    ax.set_facecolor("#FAF9F6")
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis("off")

    ax.text(
        0.5,
        0.95,
        "Dr. GForm — 100% Browser-Only System Architecture",
        ha="center",
        va="center",
        fontsize=15,
        fontweight="bold",
        color="#111827",
    )
    ax.text(
        0.5,
        0.905,
        "Zero Backend Server  •  Session-Only Tokens  •  Direct Google API & Dual AI Calls",
        ha="center",
        va="center",
        fontsize=9.5,
        color="#6B7280",
    )

    # Browser container
    browser_bg = FancyBboxPatch(
        (0.03, 0.08),
        0.56,
        0.77,
        boxstyle="round,pad=0.02,rounding_size=0.03",
        facecolor="#FFFFFF",
        edgecolor="#D1D5DB",
        linewidth=1.5,
        linestyle="--",
    )
    ax.add_patch(browser_bg)
    ax.text(0.05, 0.82, "COORDINATOR BROWSER (React 19 + Vite + TypeScript)", fontsize=9, fontweight="bold", color="#059669")

    draw_box(ax, 0.06, 0.63, 0.23, 0.13, "Control Room UI", "Dashboard, Analytics, QR, PDF", "#ECFDF5", "#10B981")
    draw_box(ax, 0.33, 0.63, 0.23, 0.13, "Google Identity (GIS)", "Multi-Account OAuth2", "#FEF3C7", "#F59E0B")
    draw_box(ax, 0.06, 0.39, 0.23, 0.14, "Rate-Limit Pacer", "110ms Spacing + Retry/Backoff", "#EFF6FF", "#3B82F6")
    draw_box(ax, 0.33, 0.39, 0.23, 0.14, "PII Privacy Shield", "Strips Names, Emails, Phones", "#F5F3FF", "#8B5CF6")
    draw_box(ax, 0.06, 0.13, 0.23, 0.14, "Browser Storage", "sessionStorage + localStorage", "#F3F4F6", "#6B7280")
    draw_box(ax, 0.33, 0.13, 0.23, 0.14, "Offline ML (~23 MB)", "Transformers.js ONNX Fallback", "#FFF7ED", "#F97316")

    # External Services
    draw_box(ax, 0.67, 0.66, 0.29, 0.14, "Google Drive & Forms APIs", "List, Counts, Toggle, Templates", "#ECFDF5", "#059669")
    draw_box(ax, 0.67, 0.45, 0.29, 0.14, "Google Sheets & Apps Script", "HOD View-Only + Timed Close", "#F0FDFA", "#0D9488")
    draw_box(ax, 0.67, 0.20, 0.29, 0.15, "BYO Cloud AI (Optional)", "Gemini / OpenAI / Groq / Ollama", "#EEF2FF", "#6366F1")

    # Arrows
    draw_arrow(ax, 0.29, 0.695, 0.33, 0.695, "", "#F59E0B")
    draw_arrow(ax, 0.175, 0.63, 0.175, 0.53, "API Calls", "#3B82F6")
    draw_arrow(ax, 0.445, 0.63, 0.445, 0.53, "", "#8B5CF6")
    draw_arrow(ax, 0.175, 0.39, 0.175, 0.27, "Cache", "#6B7280")
    draw_arrow(ax, 0.445, 0.39, 0.445, 0.27, "Failover", "#F97316")

    draw_arrow(ax, 0.56, 0.69, 0.67, 0.72, "HTTPS", "#059669")
    draw_arrow(ax, 0.56, 0.48, 0.67, 0.52, "Sync", "#0D9488")
    draw_arrow(ax, 0.56, 0.43, 0.67, 0.28, "Sanitized", "#6366F1")

    plt.tight_layout()
    plt.savefig(out_path, dpi=200, bbox_inches="tight")
    plt.close(fig)


def make_ai_pipeline_diagram(out_path: str) -> None:
    fig, ax = plt.subplots(figsize=(12, 4.4), dpi=200)
    fig.patch.set_facecolor("#FAF9F6")
    ax.set_facecolor("#FAF9F6")
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis("off")

    ax.text(
        0.5,
        0.91,
        "Dual AI & Automatic PII Privacy Shield Pipeline",
        ha="center",
        va="center",
        fontsize=14,
        fontweight="bold",
        color="#111827",
    )

    draw_box(ax, 0.03, 0.38, 0.19, 0.28, "1. Form Responses", "Fetched directly\nin browser", "#EFF6FF", "#3B82F6")
    draw_box(ax, 0.27, 0.38, 0.21, 0.28, "2. PII Sanitizer", "Drops Name, Email,\nPhone, Roll No.", "#F5F3FF", "#8B5CF6")
    draw_box(ax, 0.54, 0.53, 0.20, 0.25, "3A. Cloud AI", "Gemini / OpenAI / Groq\n(if key configured)", "#ECFDF5", "#10B981")
    draw_box(ax, 0.54, 0.16, 0.20, 0.25, "3B. Offline ~23 MB", "Auto-failover ONNX\n(zero internet needed)", "#FEF3C7", "#F59E0B")
    draw_box(ax, 0.79, 0.38, 0.18, 0.28, "4. Insights & Tags", "HOD Summary &\nAuto-Tagging", "#F0FDFA", "#0D9488")

    draw_arrow(ax, 0.22, 0.52, 0.27, 0.52, "", "#3B82F6")
    draw_arrow(ax, 0.48, 0.57, 0.54, 0.64, "Clean", "#10B981")
    draw_arrow(ax, 0.48, 0.45, 0.54, 0.29, "Offline", "#F59E0B")
    draw_arrow(ax, 0.74, 0.64, 0.79, 0.55, "", "#10B981")
    draw_arrow(ax, 0.74, 0.29, 0.79, 0.48, "", "#F59E0B")

    plt.tight_layout()
    plt.savefig(out_path, dpi=200, bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    os.makedirs("docs/diagrams", exist_ok=True)
    make_architecture_diagram("docs/diagrams/architecture.png")
    make_ai_pipeline_diagram("docs/diagrams/ai_privacy_flow.png")
    print("Diagrams generated successfully.")
