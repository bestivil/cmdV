#include <napi.h>
#import <Cocoa/Cocoa.h>
#import <ApplicationServices/ApplicationServices.h>

static NSMutableArray<NSString *> *clipboardCache = nil;
static NSPasteboard *pasteboard = nil;
static NSInteger lastChangeCount = 0;

void InitClipboardMonitor() {
  if (!clipboardCache) {
    clipboardCache = [[NSMutableArray alloc] init];
  }
  if (!pasteboard) {
    pasteboard = [NSPasteboard generalPasteboard];
    lastChangeCount = [pasteboard changeCount];
  }
}

void PollClipboard() {
  NSInteger changeCount = [pasteboard changeCount];
  if (changeCount != lastChangeCount) {
    lastChangeCount = changeCount;
    NSString *copiedString = [pasteboard stringForType:NSPasteboardTypeString];
    if (copiedString && (clipboardCache.count == 0 || ![clipboardCache[0] isEqualToString:copiedString])) {
      [clipboardCache insertObject:copiedString atIndex:0];
      if (clipboardCache.count > 9) {
        [clipboardCache removeLastObject];
      }
    }
  }
}

Napi::Value StartClipboardMonitor(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  InitClipboardMonitor();

  // Start a timer to poll the clipboard every 500ms
  dispatch_queue_t queue = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0);
  dispatch_async(queue, ^{
    while (true) {
      @autoreleasepool {
        PollClipboard();
        [NSThread sleepForTimeInterval:0.5];
      }
    }
  });

  return env.Undefined();
}

/**
 * Returns an array of the last 9 clipboard items (as strings).
 */
Napi::Value GetClipboardCache(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  InitClipboardMonitor();

  Napi::Array result = Napi::Array::New(env, clipboardCache.count);
  for (NSUInteger i = 0; i < clipboardCache.count; ++i) {
    result.Set(i, Napi::String::New(env, [clipboardCache[i] UTF8String]));
  }
  return result;
}

Napi::Object Init(Napi::Env env, Napi::Object exports) {
  exports.Set(Napi::String::New(env, "startClipboardMonitor"),
              Napi::Function::New(env, StartClipboardMonitor));
  exports.Set(Napi::String::New(env, "getClipboardCache"),
              Napi::Function::New(env, GetClipboardCache));
  return exports;
}

NODE_API_MODULE(simulator, Init)











