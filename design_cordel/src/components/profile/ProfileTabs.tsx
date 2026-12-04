import type { KeyboardEvent } from "react";

import type { ProfileTabDescriptor, ProfileTabId } from "./profileCatalog";

interface ProfileTabsProps {
  tabs: ProfileTabDescriptor[];
  activeTab: ProfileTabId;
  onSelect: (tab: ProfileTabId) => void;
}

function tabButtonId(tab: ProfileTabId) {
  return `profile-tab-${tab}`;
}

function panelId(tab: ProfileTabId) {
  return `profile-panel-${tab}`;
}

export { panelId as profilePanelId, tabButtonId as profileTabButtonId };

/**
 * Navegação lateral do perfil. Segue o padrão ARIA de tablist: setas
 * horizontais movem o foco e a seleção entre as abas.
 */
export function ProfileTabs({ tabs, activeTab, onSelect }: ProfileTabsProps) {
  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const isArrow = event.key === "ArrowRight" || event.key === "ArrowLeft";
    const isEdge = event.key === "Home" || event.key === "End";

    if (!isArrow && !isEdge) {
      return;
    }

    event.preventDefault();

    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) %
            tabs.length;

    const nextTab = tabs[nextIndex];
    onSelect(nextTab.id);
    document.getElementById(tabButtonId(nextTab.id))?.focus();
  };

  return (
    <nav aria-label="Seções do perfil" role="tablist" className="profile-tabs">
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            id={tabButtonId(tab.id)}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={isActive ? panelId(tab.id) : undefined}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`profile-tab ${isActive ? "is-active" : ""}`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" && tab.count > 0 && (
              <span className="profile-tab__count">{tab.count}</span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

export default ProfileTabs;
