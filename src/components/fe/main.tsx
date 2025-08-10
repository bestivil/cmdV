"use client";

import type React from "react";

import { useEffect, useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pin, PinOff, FileText, ImageIcon, Film, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type ContentType = "text" | "image" | "gif";

interface Item {
  id: number;
  title: string;
  description: string;
  contentType: ContentType;
  thumbnailUrl: string;
  content: {
    text?: {
      size: string;
    };
    image?: {
      url: string;
      width: number;
      height: number;
      aspectRatio: string;
      size: string;
    };
    gif?: {
      url: string;
      width: number;
      height: number;
      aspectRatio: string;
      size: string;
      duration: string;
    };
  };
}

const initialItems: Item[] = [
  {
    id: 1,
    title: "Image Example",
    description:
      "This is a sample image file with high resolution and detailed metadata information.",
    contentType: "image",
    thumbnailUrl: "/placeholder.svg?height=40&width=40",
    content: {
      image: {
        url: "/placeholder.svg?height=300&width=400",
        width: 400,
        height: 300,
        aspectRatio: "4:3",
        size: "120KB",
      },
    },
  },
  {
    id: 2,
    title: "GIF Animation",
    description:
      "An animated GIF file with multiple frames and duration information. This file contains smooth animations and is optimized for web display.",
    contentType: "gif",
    thumbnailUrl: "/placeholder.svg?height=40&width=40",
    content: {
      gif: {
        url: "/placeholder.svg?height=200&width=300",
        width: 300,
        height: 200,
        aspectRatio: "3:2",
        size: "2.5MB",
        duration: "3.2s",
      },
    },
  },
  {
    id: 3,
    title: "Text Document",
    description:
      "A text document containing important information and detailed content. This document has been formatted for easy reading and contains multiple paragraphs of relevant information that users might find useful.",
    contentType: "text",
    thumbnailUrl: "/placeholder.svg?height=40&width=40",
    content: {
      text: {
        size: "45KB",
      },
    },
  },
  {
    id: 4,
    title: "High Resolution Image",
    description:
      "A high-resolution image with detailed metadata and large file size.",
    contentType: "image",
    thumbnailUrl: "/placeholder.svg?height=40&width=40",
    content: {
      image: {
        url: "/placeholder.svg?height=250&width=350",
        width: 3500,
        height: 2500,
        aspectRatio: "7:5",
        size: "4.2MB",
      },
    },
  },
];

export default function Home() {
  const [selectedItemId, setSelectedItemId] = useState(
    initialItems[0]?.id || 1
  );
  const [items, setItems] = useState(initialItems);
  const [pinnedItems, setPinnedItems] = useState<Set<number>>(new Set());
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [showDescription, setShowDescription] = useState(false);
  const [expandedText, setExpandedText] = useState(false);
  const [fontSize, setFontSize] = useState("text-sm");
  const metadataRef = useRef<HTMLDivElement>(null);
  const [animatingItem, setAnimatingItem] = useState<number | null>(null);

  const sortedItems = [...items].sort((a, b) => {
    const aIsPinned = pinnedItems.has(a.id);
    const bIsPinned = pinnedItems.has(b.id);
    if (aIsPinned && !bIsPinned) return -1;
    if (!aIsPinned && bIsPinned) return 1;
    return 0;
  });

  const selectedIndex = sortedItems.findIndex(
    (item) => item.id === selectedItemId
  );
  const validSelectedIndex = selectedIndex >= 0 ? selectedIndex : 0;
  const selectedItem = sortedItems[validSelectedIndex] || sortedItems[0];

  useEffect(() => {
    if (selectedIndex === -1 && sortedItems.length > 0) {
      setSelectedItemId(sortedItems[0].id);
    }
  }, [selectedIndex, sortedItems]);

  const isTextLong = selectedItem?.description?.length > 200;

  const togglePin = (itemId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    setAnimatingItem(itemId);

    setPinnedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });

    setTimeout(() => {
      setAnimatingItem(null);
    }, 500);
  };

  useEffect(() => {
    if (!metadataRef.current || !selectedItem) return;

    const container = metadataRef.current;
    const containerWidth = container.offsetWidth;

    let metadataItems: string[] = [];

    if (selectedItem.contentType === "image" && selectedItem.content.image) {
      metadataItems = [
        `Dimensions: ${selectedItem.content.image.width} × ${selectedItem.content.image.height}`,
        `Aspect Ratio: ${selectedItem.content.image.aspectRatio}`,
        `Size: ${selectedItem.content.image.size}`,
      ];
    } else if (selectedItem.contentType === "gif" && selectedItem.content.gif) {
      metadataItems = [
        `Dimensions: ${selectedItem.content.gif.width} × ${selectedItem.content.gif.height}`,
        `Aspect Ratio: ${selectedItem.content.gif.aspectRatio}`,
        `Size: ${selectedItem.content.gif.size}`,
        `Duration: ${selectedItem.content.gif.duration}`,
      ];
    } else if (
      selectedItem.contentType === "text" &&
      selectedItem.content.text
    ) {
      metadataItems = [`Size: ${selectedItem.content.text.size}`];
    }

    const totalTextLength = metadataItems.join(" ").length;

    if (totalTextLength > 80 || containerWidth < 400) {
      setFontSize("text-[10px]");
    } else if (totalTextLength > 60 || containerWidth < 500) {
      setFontSize("text-xs");
    } else {
      setFontSize("text-sm");
    }
  }, [selectedItem, metadataRef.current?.offsetWidth]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (sortedItems.length === 0) return;

      if (e.key === "ArrowUp") {
        e.preventDefault();
        const currentIndex = sortedItems.findIndex(
          (item) => item.id === selectedItemId
        );
        const newIndex = currentIndex > 0 ? currentIndex - 1 : currentIndex;
        setSelectedItemId(sortedItems[newIndex].id);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        const currentIndex = sortedItems.findIndex(
          (item) => item.id === selectedItemId
        );
        const newIndex =
          currentIndex < sortedItems.length - 1
            ? currentIndex + 1
            : currentIndex;
        setSelectedItemId(sortedItems[newIndex].id);
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        if (selectedItem) {
          togglePin(selectedItem.id);
        }
      } else if (e.key === "i" || e.key === "I") {
        e.preventDefault();
        setShowDescription(!showDescription);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sortedItems, selectedItemId, selectedItem, showDescription]);

  useEffect(() => {
    setExpandedText(false);
    setShowDescription(false);
  }, [selectedItemId]);

  const getContentTypeIcon = (type: ContentType) => {
    switch (type) {
      case "text":
        return <FileText className="h-3 w-3" />;
      case "image":
        return <ImageIcon className="h-3 w-3" />;
      case "gif":
        return <Film className="h-3 w-3" />;
    }
  };

  const renderMetadata = () => {
    if (!selectedItem) return null;

    if (selectedItem.contentType === "text" && selectedItem.content.text) {
      return (
        <div
          className={cn(
            "flex flex-row justify-center items-center text-muted-foreground",
            fontSize
          )}
        >
          <div className="text-center">
            <span className="font-medium">
              Size: {selectedItem.content.text.size}
            </span>
          </div>
        </div>
      );
    } else if (
      selectedItem.contentType === "image" &&
      selectedItem.content.image
    ) {
      return (
        <div
          className={cn(
            "flex flex-row justify-around items-center gap-2 text-muted-foreground whitespace-nowrap",
            fontSize
          )}
        >
          <div className="flex-1 text-center">
            <span className="font-medium">
              Dimensions: {selectedItem.content.image.width} ×{" "}
              {selectedItem.content.image.height}
            </span>
          </div>
          <div className="flex-1 text-center">
            <span className="font-medium">
              Aspect Ratio: {selectedItem.content.image.aspectRatio}
            </span>
          </div>
          <div className="flex-1 text-center">
            <span className="font-medium">
              Size: {selectedItem.content.image.size}
            </span>
          </div>
        </div>
      );
    } else if (selectedItem.contentType === "gif" && selectedItem.content.gif) {
      return (
        <div
          className={cn(
            "flex flex-row justify-around items-center gap-2 text-muted-foreground whitespace-nowrap",
            fontSize
          )}
        >
          <div className="flex-1 text-center">
            <span className="font-medium">
              Dimensions: {selectedItem.content.gif.width} ×{" "}
              {selectedItem.content.gif.height}
            </span>
          </div>
          <div className="flex-1 text-center">
            <span className="font-medium">
              Aspect Ratio: {selectedItem.content.gif.aspectRatio}
            </span>
          </div>
          <div className="flex-1 text-center">
            <span className="font-medium">
              Size: {selectedItem.content.gif.size}
            </span>
          </div>
          <div className="flex-1 text-center">
            <span className="font-medium">
              Duration: {selectedItem.content.gif.duration}
            </span>
          </div>
        </div>
      );
    }

    return null;
  };

  const renderContent = () => {
    if (!selectedItem) return null;

    if (selectedItem.contentType === "text") {
      return (
        <div className="bg-muted/20 rounded-md p-6 h-64 overflow-auto">
          <p className="text-muted-foreground">{selectedItem.description}</p>
        </div>
      );
    } else if (
      selectedItem.contentType === "image" &&
      selectedItem.content.image
    ) {
      return (
        <div className="relative aspect-video w-full overflow-hidden rounded-md">
          <img
            src={selectedItem.content.image.url || "/placeholder.svg"}
            alt={selectedItem.title}
            className="object-cover w-full h-full"
          />
        </div>
      );
    } else if (selectedItem.contentType === "gif" && selectedItem.content.gif) {
      return (
        <div className="relative aspect-video w-full overflow-hidden rounded-md">
          <img
            src={selectedItem.content.gif.url || "/placeholder.svg"}
            alt={selectedItem.title}
            className="object-cover w-full h-full"
          />
          <div className="absolute bottom-2 right-2 bg-background/80 backdrop-blur-sm px-2 py-1 rounded text-xs">
            GIF • {selectedItem.content.gif.duration}
          </div>
        </div>
      );
    }

    return null;
  };

  if (!items.length || !selectedItem) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="text-center">
          <p className="text-muted-foreground">No items available</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="grid w-full max-w-4xl grid-cols-1 gap-2 md:grid-cols-5">
        <div className="flex flex-col space-y-2 md:col-span-2">
          {sortedItems.map((item, index) => (
            <div
              key={item.id}
              className={cn(
                "group relative cursor-pointer rounded-md border p-4 transition-all border-border/50 flex items-center gap-3",
                validSelectedIndex === index
                  ? "bg-primary/10 text-primary"
                  : "hover:border-primary/50",
                animatingItem === item.id && "z-10"
              )}
              onClick={() => setSelectedItemId(item.id)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              tabIndex={0}
            >
              <div className="flex-shrink-0 relative">
                <img
                  src={item.thumbnailUrl || "/placeholder.svg"}
                  alt={item.title}
                  width={24}
                  height={24}
                  className="rounded object-cover"
                />
                <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5">
                  {getContentTypeIcon(item.contentType)}
                </div>
              </div>
              <div className="flex-1 flex items-center justify-between">
                <h3 className="font-medium">{item.title}</h3>
                <div className="flex items-center">
                  {pinnedItems.has(item.id) ? (
                    <PinOff
                      className={cn(
                        "h-4 w-4 transition-colors",
                        validSelectedIndex === index
                          ? "text-primary"
                          : "text-muted-foreground hover:text-primary"
                      )}
                      onClick={(e) => togglePin(item.id, e)}
                    />
                  ) : (
                    <Pin
                      className={cn(
                        "h-4 w-4 transition-colors",
                        validSelectedIndex === index
                          ? "text-primary"
                          : hoveredIndex === index
                          ? "text-primary"
                          : "text-muted-foreground/50 hover:text-primary"
                      )}
                      onClick={(e) => togglePin(item.id, e)}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <Card className="md:col-span-3 border-0 bg-card/50">
          <CardContent className="flex flex-col space-y-4 p-6">
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                {getContentTypeIcon(selectedItem.contentType)}
                <h2 className="text-2xl font-bold">{selectedItem.title}</h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-8 w-8 p-0 rounded-full transition-colors",
                  showDescription
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-primary"
                )}
                onClick={() => setShowDescription(!showDescription)}
              >
                <Info className="h-4 w-4" />
              </Button>
            </div>
            <div ref={metadataRef}>{renderMetadata()}</div>
            {renderContent()}
            {showDescription && selectedItem.contentType !== "text" && (
              <div className="relative">
                <div
                  className={cn(
                    "overflow-hidden transition-all duration-300",
                    !expandedText && isTextLong && "max-h-32"
                  )}
                >
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedItem.description}
                  </p>
                </div>
                {isTextLong && (
                  <div className="relative">
                    {!expandedText && (
                      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-card via-card/80 to-transparent pointer-events-none" />
                    )}
                    <div className="flex justify-center pt-4">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="bg-background/80 backdrop-blur-sm border border-border/50 hover:bg-background/90 transition-all duration-200 px-4 py-2 rounded-full"
                        onClick={() => setExpandedText(!expandedText)}
                      >
                        {expandedText ? "Show less" : "Show more"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
