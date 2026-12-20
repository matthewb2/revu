package com.revu.agent.tool;

import com.revu.agent.tool.dto.PriceInfo;

public interface PriceLookupTool {
    PriceInfo lookup(String productName, String brand);
}
