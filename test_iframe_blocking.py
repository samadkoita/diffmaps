#!/usr/bin/env env python3
"""
Test if GitHub allows iframe embedding by checking X-Frame-Options header
"""

import requests

def check_iframe_allowed(url):
    """Check if a URL can be embedded in an iframe"""
    try:
        response = requests.get(url, timeout=10)

        print(f"\n{'='*70}")
        print(f"Testing URL: {url}")
        print(f"{'='*70}")
        print(f"Status Code: {response.status_code}")

        # Check for X-Frame-Options header
        x_frame_options = response.headers.get('X-Frame-Options', None)
        csp = response.headers.get('Content-Security-Policy', None)

        print(f"\nX-Frame-Options: {x_frame_options}")

        if csp:
            # Only show frame-ancestors part of CSP
            csp_parts = [part.strip() for part in csp.split(';')]
            frame_csp = [p for p in csp_parts if 'frame-ancestors' in p.lower()]
            if frame_csp:
                print(f"CSP frame-ancestors: {frame_csp[0]}")
            else:
                print(f"CSP: (no frame-ancestors directive)")
        else:
            print(f"Content-Security-Policy: None")

        # Determine if iframe is blocked
        blocked = False
        reason = []

        if x_frame_options:
            if x_frame_options.upper() in ['DENY', 'SAMEORIGIN']:
                blocked = True
                reason.append(f"X-Frame-Options: {x_frame_options}")

        if csp and 'frame-ancestors' in csp.lower():
            if "'none'" in csp.lower() or "frame-ancestors 'self'" in csp.lower():
                blocked = True
                reason.append("CSP frame-ancestors restricts embedding")

        print(f"\n{'='*70}")
        if blocked:
            print(f"❌ BLOCKED - Iframe embedding is NOT allowed")
            print(f"Reason: {', '.join(reason)}")
        else:
            print(f"✅ ALLOWED - Iframe embedding appears to be allowed")
            print(f"Note: No blocking headers detected")
        print(f"{'='*70}\n")

        return not blocked

    except Exception as e:
        print(f"Error checking URL: {e}")
        return False

if __name__ == "__main__":
    # Test URLs
    test_urls = [
        "https://github.com/karpathy/nanochat/commit/8892470f2975d80e6ef8c2f25d72d890beb50398",
        "https://github.com/karpathy/nanochat",
        "https://github.com",
    ]

    results = {}
    for url in test_urls:
        results[url] = check_iframe_allowed(url)

    # Summary
    print("\n" + "="*70)
    print("SUMMARY")
    print("="*70)
    for url, allowed in results.items():
        status = "✅ Allowed" if allowed else "❌ Blocked"
        print(f"{status}: {url}")
