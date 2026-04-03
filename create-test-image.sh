#!/bin/bash
# Create a simple colored rectangle image using AppleScript and Preview automation
osascript << 'ASCRIPT'
use framework "AppKit"
use framework "Foundation"

set imageWidth to 400
set imageHeight to 300

set img to current application's NSImage's alloc()'s initWithSize:{imageWidth, imageHeight}
img's lockFocus()

-- Define colors
set colors to {{255, 0, 0}, {0, 255, 0}, {0, 0, 255}, {255, 255, 0}, {0, 0, 0}, {255, 255, 255}, {128, 128, 128}, {255, 0, 255}}

repeat with i from 0 to 7
    set colorTuple to item (i + 1) of colors
    set r to (item 1 of colorTuple) / 255.0
    set g to (item 2 of colorTuple) / 255.0
    set b to (item 3 of colorTuple) / 255.0
    
    set nsColor to current application's NSColor's colorWithCalibratedRed:r green:g blue:b alpha:1.0
    nsColor's |set|()
    
    set x to (i mod 4) * 100
    set y to ((i div 4) * 150)
    
    set rect to current application's NSMakeRect(x, y, 100, 150)
    current application's NSBezierPath's fillRect:rect
end repeat

img's unlockFocus()

-- Save as PNG
set tiffData to img's TIFFRepresentation()
set bitmapRep to current application's NSBitmapImageRep's imageRepWithData:tiffData
set pngData to bitmapRep's representationUsingType:(current application's NSPNGFileType) |properties|:(missing value)
set outputPath to "/Users/matt.wilson/Desktop/clauded/palette_tool/test-image.png"
pngData's writeToFile:outputPath atomically:true
ASCRIPT
chmod +x create-test-image.sh
